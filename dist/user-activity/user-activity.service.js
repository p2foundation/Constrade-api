"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var UserActivityService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserActivityService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const crypto = __importStar(require("crypto"));
let UserActivityService = UserActivityService_1 = class UserActivityService {
    prisma;
    logger = new common_1.Logger(UserActivityService_1.name);
    SESSION_TIMEOUT = 24 * 60 * 60 * 1000;
    RISK_THRESHOLDS = {
        LOW: 0,
        MEDIUM: 30,
        HIGH: 70,
        CRITICAL: 90,
    };
    constructor(prisma) {
        this.prisma = prisma;
    }
    async onModuleInit() {
        try {
            await this.cleanupExpiredSessions();
        }
        catch (error) {
            this.logger.warn('Failed to cleanup expired sessions on startup - database may be unavailable');
        }
        setInterval(() => {
            this.cleanupExpiredSessions().catch((error) => {
                this.logger.warn('Failed to cleanup expired sessions - database may be unavailable');
            });
        }, 60 * 60 * 1000);
    }
    async trackLogin(userId, request, loginMethod = 'PASSWORD', mfaVerified = false) {
        const ipAddress = this.getClientIp(request);
        const userAgent = request.get('User-Agent') || '';
        const deviceFingerprint = this.generateDeviceFingerprint(request);
        const location = await this.getLocationData(ipAddress);
        const riskScore = await this.calculateRiskScore(userId, ipAddress, userAgent, location);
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
        await this.detectSuspiciousLogin(userId, session, location);
        await this.prisma.user.update({
            where: { id: userId },
            data: { lastLoginAt: new Date() },
        });
        await this.updateDailyMetrics('login');
        this.logger.log(`User ${userId} logged in from ${ipAddress} (Risk: ${riskScore})`);
        return session;
    }
    async trackLogout(sessionToken, reason = 'USER_LOGOUT') {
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
    async updateSessionActivity(sessionToken) {
        return this.prisma.userSession.update({
            where: { sessionToken },
            data: { lastActivityAt: new Date() },
        });
    }
    async trackFailedLogin(email, request, reason = 'INVALID_CREDENTIALS') {
        const ipAddress = this.getClientIp(request);
        const userAgent = request.get('User-Agent') || '';
        await this.createSecurityEvent({
            eventType: 'FAILED_LOGIN',
            severity: 'MEDIUM',
            ipAddress,
            userAgent,
            description: `Failed login attempt for ${email}: ${reason}`,
            metadata: { email, reason },
        });
        await this.updateDailyMetrics('failed_login');
        await this.detectBruteForceAttack(ipAddress, email);
    }
    async createSecurityEvent(data) {
        return this.prisma.securityEvent.create({
            data: {
                ...data,
                ipAddress: this.hashIpAddress(data.ipAddress),
            },
        });
    }
    async getUserSessions(userId, limit = 50) {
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
    async getActiveSessions(limit = 100) {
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
    async getSecurityEvents(filters = {}) {
        const where = {};
        if (filters.severity)
            where.severity = filters.severity;
        if (filters.eventType)
            where.eventType = filters.eventType;
        if (filters.resolved !== undefined)
            where.resolved = filters.resolved;
        if (filters.startDate || filters.endDate) {
            where.createdAt = {};
            if (filters.startDate)
                where.createdAt.gte = filters.startDate;
            if (filters.endDate)
                where.createdAt.lte = filters.endDate;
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
    async getActivityMetrics(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const metrics = await this.prisma.activityMetrics.findMany({
            where: {
                date: { gte: startDate },
            },
            orderBy: { date: 'desc' },
        });
        const activeSessions = await this.prisma.userSession.count({
            where: {
                status: 'ACTIVE',
                expiresAt: { gt: new Date() },
            },
        });
        const unresolvedEvents = await this.prisma.securityEvent.count({
            where: { resolved: false },
        });
        return {
            metrics,
            currentActiveSessions: activeSessions,
            unresolvedSecurityEvents: unresolvedEvents,
        };
    }
    async getRealTimeMonitoring() {
        const now = new Date();
        const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const [recentLogins, activeSessions, recentSecurityEvents, topCountries, suspiciousLogins, unresolvedEvents,] = await Promise.all([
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
    async terminateSession(sessionId, reason, adminId) {
        const session = await this.prisma.userSession.update({
            where: { id: sessionId },
            data: {
                status: 'TERMINATED',
                terminatedAt: new Date(),
                terminationReason: reason,
            },
        });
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
    async resolveSecurityEvent(eventId, resolverId) {
        const event = await this.prisma.securityEvent.update({
            where: { id: eventId },
            data: {
                resolved: true,
                resolvedBy: resolverId,
                resolvedAt: new Date(),
            },
        });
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
    getClientIp(request) {
        const forwarded = request.headers['x-forwarded-for'];
        const realIp = request.headers['x-real-ip'];
        const ip = forwarded?.split(',')[0] || realIp || request.connection.remoteAddress;
        return ip?.replace('::ffff:', '') || 'unknown';
    }
    hashIpAddress(ip) {
        return crypto.createHash('sha256').update(ip + process.env.IP_HASH_SALT).digest('hex');
    }
    generateSessionToken() {
        return crypto.randomBytes(32).toString('hex');
    }
    generateDeviceFingerprint(request) {
        const userAgent = request.get('User-Agent') || 'unknown';
        return crypto.createHash('md5').update(userAgent).digest('hex');
    }
    async getLocationData(ipAddress) {
        try {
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
            await this.prisma.geoIpCache.create({
                data: {
                    ipAddress,
                    ...location,
                },
            });
            return location;
        }
        catch (error) {
            this.logger.warn(`Failed to get location for IP ${ipAddress}:`, error);
            return null;
        }
    }
    async calculateRiskScore(userId, ipAddress, userAgent, location) {
        let riskScore = 0;
        const recentSessions = await this.prisma.userSession.findMany({
            where: {
                userId,
                createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
            },
            distinct: ['ipAddress'],
        });
        const isNewLocation = !recentSessions.some(session => this.hashIpAddress(ipAddress) === session.ipAddress);
        if (isNewLocation)
            riskScore += 20;
        if (location?.isProxy)
            riskScore += 30;
        if (location?.isVpn)
            riskScore += 15;
        if (location?.riskLevel > 0)
            riskScore += location.riskLevel * 10;
        if (userAgent.includes('bot') || userAgent.includes('crawler')) {
            riskScore += 25;
        }
        const hour = new Date().getHours();
        if (hour < 6 || hour > 22)
            riskScore += 10;
        return Math.min(riskScore, 100);
    }
    async detectSuspiciousLogin(userId, session, location) {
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
    async detectBruteForceAttack(ipAddress, email) {
        const recentFailures = await this.prisma.securityEvent.count({
            where: {
                eventType: 'FAILED_LOGIN',
                ipAddress: this.hashIpAddress(ipAddress),
                createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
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
    async updateDailyMetrics(type) {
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
    async getTopCountries(hours) {
        const since = new Date(Date.now() - hours * 60 * 60 * 1000);
        const sessions = await this.prisma.userSession.findMany({
            where: {
                createdAt: { gte: since },
                location: { not: {} },
            },
            select: { location: true },
        });
        const countryCounts = {};
        sessions.forEach(session => {
            const location = session.location;
            const country = location?.country || 'Unknown';
            countryCounts[country] = (countryCounts[country] || 0) + 1;
        });
        return Object.entries(countryCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([country, count]) => ({ country, count }));
    }
    async cleanupExpiredSessions() {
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
        }
        catch (error) {
            if (error?.code === 'P1001' || error?.message?.includes('Tenant or user not found')) {
                this.logger.debug('Skipping session cleanup - database unavailable');
                return;
            }
            throw error;
        }
    }
};
exports.UserActivityService = UserActivityService;
exports.UserActivityService = UserActivityService = UserActivityService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UserActivityService);
//# sourceMappingURL=user-activity.service.js.map