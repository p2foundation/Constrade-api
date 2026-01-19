import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Request } from 'express';
import * as crypto from 'crypto';

@Injectable()
export class UserActivityService implements OnModuleInit {
  private readonly logger = new Logger(UserActivityService.name);
  private readonly SESSION_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours
  private readonly RISK_THRESHOLDS = {
    LOW: 0,
    MEDIUM: 30,
    HIGH: 70,
    CRITICAL: 90,
  };

  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    try {
      await this.cleanupExpiredSessions();
    } catch (error) {
      this.logger.warn('Failed to cleanup expired sessions on startup - database may be unavailable');
    }
    // Schedule cleanup every hour
    setInterval(() => {
      this.cleanupExpiredSessions().catch((error) => {
        this.logger.warn('Failed to cleanup expired sessions - database may be unavailable');
      });
    }, 60 * 60 * 1000);
  }

  /**
   * Track user login and create session
   */
  async trackLogin(
    userId: string,
    request: Request,
    loginMethod: string = 'PASSWORD',
    mfaVerified: boolean = false,
  ) {
    const ipAddress = this.getClientIp(request);
    const userAgent = request.get('User-Agent') || '';
    const deviceFingerprint = this.generateDeviceFingerprint(request);
    
    // Get location data
    const location = await this.getLocationData(ipAddress);
    
    // Calculate risk score
    const riskScore = await this.calculateRiskScore(userId, ipAddress, userAgent, location);
    
    // Create session
    const session = await this.prisma.userSession.create({
      data: {
        userId,
        sessionToken: this.generateSessionToken(),
        ipAddress: this.hashIpAddress(ipAddress),
        userAgent,
        deviceFingerprint,
        location,
        loginMethod,
        expiresAt: new Date(Date.now() + this.SESSION_TIMEOUT),
        riskScore,
        mfaVerified,
      },
    });

    // Check for suspicious login patterns
    await this.detectSuspiciousLogin(userId, session, location);

    // Update user's last login
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });

    // Update daily metrics
    await this.updateDailyMetrics('login');

    this.logger.log(`User ${userId} logged in from ${ipAddress} (Risk: ${riskScore})`);
    
    return session;
  }

  /**
   * Track user logout
   */
  async trackLogout(sessionToken: string, reason: string = 'USER_LOGOUT') {
    const session = await this.prisma.userSession.update({
      where: { sessionToken },
      data: {
        status: 'TERMINATED',
        terminatedAt: new Date(),
        terminationReason: reason,
      },
    });

    this.logger.log(`Session terminated: ${sessionToken} (${reason})`);
    return session;
  }

  /**
   * Update session activity
   */
  async updateSessionActivity(sessionToken: string) {
    return this.prisma.userSession.update({
      where: { sessionToken },
      data: { lastActivityAt: new Date() },
    });
  }

  /**
   * Track failed login attempt
   */
  async trackFailedLogin(email: string, request: Request, reason: string = 'INVALID_CREDENTIALS') {
    const ipAddress = this.getClientIp(request);
    const userAgent = request.get('User-Agent') || '';

    // Create security event for failed login
    await this.createSecurityEvent({
      eventType: 'FAILED_LOGIN',
      severity: 'MEDIUM',
      ipAddress,
      userAgent,
      description: `Failed login attempt for ${email}: ${reason}`,
      metadata: { email, reason },
    });

    // Update daily metrics
    await this.updateDailyMetrics('failed_login');

    // Check for brute force attack
    await this.detectBruteForceAttack(ipAddress, email);
  }

  /**
   * Create security event
   */
  async createSecurityEvent(data: {
    eventType: string;
    severity?: string;
    ipAddress: string;
    userAgent?: string;
    description: string;
    metadata?: any;
    userId?: string;
  }) {
    return this.prisma.securityEvent.create({
      data: {
        ...data,
        ipAddress: this.hashIpAddress(data.ipAddress),
      },
    });
  }

  /**
   * Get user session history
   */
  async getUserSessions(userId: string, limit: number = 50) {
    return this.prisma.userSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  /**
   * Get active sessions
   */
  async getActiveSessions(limit: number = 100) {
    return this.prisma.userSession.findMany({
      where: {
        status: 'ACTIVE',
        expiresAt: { gt: new Date() },
      },
      orderBy: { lastActivityAt: 'desc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });
  }

  /**
   * Get security events
   */
  async getSecurityEvents(filters: {
    severity?: string;
    eventType?: string;
    resolved?: boolean;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  } = {}) {
    const where: any = {};
    
    if (filters.severity) where.severity = filters.severity;
    if (filters.eventType) where.eventType = filters.eventType;
    if (filters.resolved !== undefined) where.resolved = filters.resolved;
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = filters.startDate;
      if (filters.endDate) where.createdAt.lte = filters.endDate;
    }

    return this.prisma.securityEvent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters.limit || 100,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  /**
   * Get activity metrics for dashboard
   */
  async getActivityMetrics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const metrics = await this.prisma.activityMetrics.findMany({
      where: {
        date: { gte: startDate },
      },
      orderBy: { date: 'desc' },
    });

    // Get current active sessions
    const activeSessions = await this.prisma.userSession.count({
      where: {
        status: 'ACTIVE',
        expiresAt: { gt: new Date() },
      },
    });

    // Get unresolved security events
    const unresolvedEvents = await this.prisma.securityEvent.count({
      where: { resolved: false },
    });

    return {
      metrics,
      currentActiveSessions: activeSessions,
      unresolvedSecurityEvents: unresolvedEvents,
    };
  }

  /**
   * Get real-time monitoring data
   */
  async getRealTimeMonitoring() {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [
      recentLogins,
      activeSessions,
      recentSecurityEvents,
      topCountries,
      suspiciousLogins,
      unresolvedEvents,
    ] = await Promise.all([
      this.prisma.userSession.count({
        where: { createdAt: { gte: oneHourAgo } },
      }),
      this.prisma.userSession.count({
        where: {
          status: 'ACTIVE',
          lastActivityAt: { gte: oneHourAgo },
        },
      }),
      this.prisma.securityEvent.count({
        where: { createdAt: { gte: oneHourAgo } },
      }),
      this.getTopCountries(24),
      this.prisma.userSession.count({
        where: {
          createdAt: { gte: twentyFourHoursAgo },
          riskScore: { gte: this.RISK_THRESHOLDS.HIGH },
        },
      }),
      this.prisma.securityEvent.count({
        where: { resolved: false },
      }),
    ]);

    return {
      recentLogins,
      activeSessions,
      recentSecurityEvents,
      topCountries,
      suspiciousLogins,
      unresolvedSecurityEvents: unresolvedEvents,
      timestamp: now,
    };
  }

  /**
   * Terminate user session
   */
  async terminateSession(sessionId: string, reason: string, adminId: string) {
    const session = await this.prisma.userSession.update({
      where: { id: sessionId },
      data: {
        status: 'TERMINATED',
        terminatedAt: new Date(),
        terminationReason: reason,
      },
    });

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'TERMINATE_SESSION',
        entityType: 'UserSession',
        entityId: sessionId,
        oldValue: { status: 'ACTIVE' },
        newValue: { status: 'TERMINATED', reason },
      },
    });

    return session;
  }

  /**
   * Resolve security event
   */
  async resolveSecurityEvent(eventId: string, resolverId: string) {
    const event = await this.prisma.securityEvent.update({
      where: { id: eventId },
      data: {
        resolved: true,
        resolvedBy: resolverId,
        resolvedAt: new Date(),
      },
    });

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        userId: resolverId,
        action: 'RESOLVE_SECURITY_EVENT',
        entityType: 'SecurityEvent',
        entityId: eventId,
        oldValue: { resolved: false },
        newValue: { resolved: true },
      },
    });

    return event;
  }

  // Private helper methods

  private getClientIp(request: Request): string {
    const forwarded = request.headers['x-forwarded-for'] as string;
    const realIp = request.headers['x-real-ip'] as string;
    const ip = forwarded?.split(',')[0] || realIp || request.connection.remoteAddress;
    return ip?.replace('::ffff:', '') || 'unknown';
  }

  private hashIpAddress(ip: string): string {
    // Hash IP for privacy but keep it consistent for the same IP
    return crypto.createHash('sha256').update(ip + process.env.IP_HASH_SALT).digest('hex');
  }

  private generateSessionToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private generateDeviceFingerprint(request: Request): string {
    // Simple hash of user agent string for device identification
    // TODO: Replace with proper user agent parsing library later
    const userAgent = request.get('User-Agent') || 'unknown';
    return crypto.createHash('md5').update(userAgent).digest('hex');
  }

  private async getLocationData(ipAddress: string): Promise<any> {
    try {
      // Check cache first
      const cached = await this.prisma.geoIpCache.findUnique({
        where: { ipAddress },
      });

      if (cached) {
        return {
          country: cached.country,
          countryCode: cached.countryCode,
          city: cached.city,
          region: cached.region,
          latitude: cached.latitude,
          longitude: cached.longitude,
          isProxy: cached.isProxy,
          isVpn: cached.isVpn,
          riskLevel: cached.riskLevel,
        };
      }

      // TODO: Implement actual GeoIP lookup service
      // For now, return mock data
      const location = {
        country: 'Ghana',
        countryCode: 'GH',
        city: 'Accra',
        region: 'Greater Accra',
        latitude: 5.6037,
        longitude: -0.1870,
        isProxy: false,
        isVpn: false,
        riskLevel: 0,
      };

      // Cache the result
      await this.prisma.geoIpCache.create({
        data: {
          ipAddress,
          ...location,
        },
      });

      return location;
    } catch (error) {
      this.logger.warn(`Failed to get location for IP ${ipAddress}:`, error);
      return null;
    }
  }

  private async calculateRiskScore(
    userId: string,
    ipAddress: string,
    userAgent: string,
    location: any,
  ): Promise<number> {
    let riskScore = 0;

    // Check if it's a new location for the user
    const recentSessions = await this.prisma.userSession.findMany({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
      },
      distinct: ['ipAddress'],
    });

    const isNewLocation = !recentSessions.some(session => 
      this.hashIpAddress(ipAddress) === session.ipAddress
    );
    if (isNewLocation) riskScore += 20;

    // Check for suspicious IP characteristics
    if (location?.isProxy) riskScore += 30;
    if (location?.isVpn) riskScore += 15;
    if (location?.riskLevel > 0) riskScore += location.riskLevel * 10;

    // Check for suspicious user agent
    if (userAgent.includes('bot') || userAgent.includes('crawler')) {
      riskScore += 25;
    }

    // Check time of day (unusual login hours)
    const hour = new Date().getHours();
    if (hour < 6 || hour > 22) riskScore += 10;

    return Math.min(riskScore, 100);
  }

  private async detectSuspiciousLogin(userId: string, session: any, location: any) {
    if (session.riskScore >= this.RISK_THRESHOLDS.HIGH) {
      await this.createSecurityEvent({
        eventType: 'SUSPICIOUS_LOGIN',
        severity: session.riskScore >= this.RISK_THRESHOLDS.CRITICAL ? 'CRITICAL' : 'HIGH',
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        description: `Suspicious login detected for user ${userId}`,
        metadata: {
          userId,
          sessionId: session.id,
          riskScore: session.riskScore,
          location,
        },
      });

      await this.updateDailyMetrics('suspicious_activity');
    }
  }

  private async detectBruteForceAttack(ipAddress: string, email: string) {
    const recentFailures = await this.prisma.securityEvent.count({
      where: {
        eventType: 'FAILED_LOGIN',
        ipAddress: this.hashIpAddress(ipAddress),
        createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) }, // Last hour
      },
    });

    if (recentFailures >= 5) {
      await this.createSecurityEvent({
        eventType: 'BRUTE_FORCE_ATTACK',
        severity: 'HIGH',
        ipAddress,
        description: `Brute force attack detected from ${ipAddress}`,
        metadata: { email, failureCount: recentFailures },
      });
    }
  }

  private async updateDailyMetrics(type: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const metrics = await this.prisma.activityMetrics.upsert({
      where: { date: today },
      update: {
        [type === 'login' ? 'totalLogins' : 
         type === 'failed_login' ? 'failedLogins' : 
         type === 'suspicious_activity' ? 'suspiciousActivities' : 
         'newUsers']: {
          increment: 1,
        },
      },
      create: {
        date: today,
        [type === 'login' ? 'totalLogins' : 
         type === 'failed_login' ? 'failedLogins' : 
         type === 'suspicious_activity' ? 'suspiciousActivities' : 
         'newUsers']: 1,
      },
    });

    return metrics;
  }

  private async getTopCountries(hours: number) {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const sessions = await this.prisma.userSession.findMany({
      where: {
        createdAt: { gte: since },
        location: { not: {} },
      },
      select: { location: true },
    });

    const countryCounts: Record<string, number> = {};
    sessions.forEach(session => {
      const location = session.location as any;
      const country = location?.country || 'Unknown';
      countryCounts[country] = (countryCounts[country] || 0) + 1;
    });

    return Object.entries(countryCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([country, count]) => ({ country, count }));
  }

  private async cleanupExpiredSessions() {
    try {
      const result = await this.prisma.userSession.deleteMany({
        where: {
          OR: [
            { expiresAt: { lt: new Date() } },
            { 
              status: 'ACTIVE',
              lastActivityAt: { lt: new Date(Date.now() - this.SESSION_TIMEOUT) }
            },
          ],
        },
      });

      if (result.count > 0) {
        this.logger.log(`Cleaned up ${result.count} expired sessions`);
      }
    } catch (error: any) {
      // Silently fail if database is unavailable - this is expected during degraded mode
      if (error?.code === 'P1001' || error?.message?.includes('Tenant or user not found')) {
        this.logger.debug('Skipping session cleanup - database unavailable');
        return;
      }
      // Re-throw unexpected errors
      throw error;
    }
  }
}
