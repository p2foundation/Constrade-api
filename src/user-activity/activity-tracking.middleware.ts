import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { UserActivityService } from './user-activity.service';

@Injectable()
export class ActivityTrackingMiddleware implements NestMiddleware {
  private readonly logger = new Logger(ActivityTrackingMiddleware.name);
  private readonly excludedPaths = [
    '/health',
    '/api/docs',
    '/api/v1/auth/login',
    '/api/v1/auth/register',
    '/favicon.ico',
    '/static',
  ];

  constructor(
    private readonly activityService: UserActivityService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    // Skip tracking for excluded paths
    if (this.shouldSkipPath(req.path)) {
      return next();
    }

    const startTime = Date.now();
    const ipAddress = this.getClientIp(req);
    const userAgent = req.get('User-Agent') || '';

    // Add activity tracking to response locals
    res.locals.activityTracking = {
      startTime,
      ipAddress,
      userAgent,
    };

    // Track the request
    this.trackRequest(req, ipAddress, userAgent);

    // Override res.end to track response
    const originalEnd = res.end;
    const self = this; // Capture middleware instance
    res.end = function(this: Response, ...args: any[]) {
      this.locals.activityTracking.endTime = Date.now();
      this.locals.activityTracking.duration = 
        this.locals.activityTracking.endTime - this.locals.activityTracking.startTime;
      
      // Track response using the captured middleware context
      self.trackResponse(this, req);
      
      originalEnd.apply(this, args);
    }.bind(res);

    next();
  }

  private shouldSkipPath(path: string): boolean {
    return this.excludedPaths.some(excluded => path.startsWith(excluded));
  }

  private getClientIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'] as string;
    const realIp = req.headers['x-real-ip'] as string;
    const ip = forwarded?.split(',')[0] || realIp || req.connection.remoteAddress;
    return ip?.replace('::ffff:', '') || 'unknown';
  }

  private async trackRequest(req: Request, ipAddress: string, userAgent: string) {
    try {
      // Check for suspicious patterns
      await this.detectSuspiciousRequest(req, ipAddress, userAgent);

      // Track API usage patterns
      if (req.path.startsWith('/api/v1/')) {
        await this.trackApiUsage(req, ipAddress, userAgent);
      }
    } catch (error) {
      this.logger.warn('Failed to track request:', error);
    }
  }

  private async trackResponse(res: any, req: Request) {
    try {
      const { duration, ipAddress, userAgent } = res.locals.activityTracking;
      
      // Log slow requests
      if (duration > 5000) { // 5 seconds
        await this.activityService.createSecurityEvent({
          eventType: 'SLOW_REQUEST',
          severity: 'LOW',
          ipAddress,
          userAgent,
          description: `Slow request detected: ${req.method} ${req.path} took ${duration}ms`,
          metadata: {
            method: req.method,
            path: req.path,
            duration,
            statusCode: res.statusCode,
          },
        });
      }

      // Track error responses
      if (res.statusCode >= 400) {
        await this.trackErrorResponse(req, res, ipAddress, userAgent);
      }
    } catch (error) {
      this.logger.warn('Failed to track response:', error);
    }
  }

  private async detectSuspiciousRequest(req: Request, ipAddress: string, userAgent: string) {
    // Check for SQL injection patterns
    const sqlPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|SCRIPT)\b)/i,
      /(--|\*\/|\/\*)/,
      /(\bOR\b.*=.*\bOR\b)/i,
    ];

    const url = req.url;
    const body = JSON.stringify(req.body);

    for (const pattern of sqlPatterns) {
      if (pattern.test(url) || pattern.test(body)) {
        await this.activityService.createSecurityEvent({
          eventType: 'SQL_INJECTION_ATTEMPT',
          severity: 'HIGH',
          ipAddress,
          userAgent,
          description: `SQL injection attempt detected: ${req.method} ${req.path}`,
          metadata: {
            method: req.method,
            path: req.path,
            url,
            body: req.body,
          },
        });
        break;
      }
    }

    // Check for XSS patterns
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/i,
      /on\w+\s*=/i,
    ];

    for (const pattern of xssPatterns) {
      if (pattern.test(url) || pattern.test(body)) {
        await this.activityService.createSecurityEvent({
          eventType: 'XSS_ATTEMPT',
          severity: 'HIGH',
          ipAddress,
          userAgent,
          description: `XSS attempt detected: ${req.method} ${req.path}`,
          metadata: {
            method: req.method,
            path: req.path,
            url,
            body: req.body,
          },
        });
        break;
      }
    }

    // Check for rate limiting (simplified)
    const clientIdentifier = `${ipAddress}:${req.path}`;
    // TODO: Implement proper rate limiting with Redis
  }

  private async trackApiUsage(req: Request, ipAddress: string, userAgent: string) {
    // Track unusual API usage patterns
    const sensitiveEndpoints = [
      '/api/v1/admin',
      '/api/v1/users',
      '/api/v1/auctions',
      '/api/v1/trading',
    ];

    const isSensitiveEndpoint = sensitiveEndpoints.some(endpoint => 
      req.path.startsWith(endpoint)
    );

    if (isSensitiveEndpoint) {
      // Log access to sensitive endpoints
      this.logger.debug(`Sensitive endpoint access: ${req.method} ${req.path} from ${ipAddress}`);
    }
  }

  private async trackErrorResponse(req: Request, res: Response, ipAddress: string, userAgent: string) {
    const severity = res.statusCode >= 500 ? 'MEDIUM' : 'LOW';
    
    await this.activityService.createSecurityEvent({
      eventType: 'HTTP_ERROR_RESPONSE',
      severity,
      ipAddress,
      userAgent,
      description: `HTTP error response: ${req.method} ${req.path} returned ${res.statusCode}`,
      metadata: {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
      },
    });
  }
}
