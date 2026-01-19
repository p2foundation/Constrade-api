"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ActivityTrackingMiddleware_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityTrackingMiddleware = void 0;
const common_1 = require("@nestjs/common");
const user_activity_service_1 = require("./user-activity.service");
let ActivityTrackingMiddleware = ActivityTrackingMiddleware_1 = class ActivityTrackingMiddleware {
    activityService;
    logger = new common_1.Logger(ActivityTrackingMiddleware_1.name);
    excludedPaths = [
        '/health',
        '/api/docs',
        '/api/v1/auth/login',
        '/api/v1/auth/register',
        '/favicon.ico',
        '/static',
    ];
    constructor(activityService) {
        this.activityService = activityService;
    }
    async use(req, res, next) {
        if (this.shouldSkipPath(req.path)) {
            return next();
        }
        const startTime = Date.now();
        const ipAddress = this.getClientIp(req);
        const userAgent = req.get('User-Agent') || '';
        res.locals.activityTracking = {
            startTime,
            ipAddress,
            userAgent,
        };
        this.trackRequest(req, ipAddress, userAgent);
        const originalEnd = res.end;
        const self = this;
        res.end = function (...args) {
            this.locals.activityTracking.endTime = Date.now();
            this.locals.activityTracking.duration =
                this.locals.activityTracking.endTime - this.locals.activityTracking.startTime;
            self.trackResponse(this, req);
            originalEnd.apply(this, args);
        }.bind(res);
        next();
    }
    shouldSkipPath(path) {
        return this.excludedPaths.some(excluded => path.startsWith(excluded));
    }
    getClientIp(req) {
        const forwarded = req.headers['x-forwarded-for'];
        const realIp = req.headers['x-real-ip'];
        const ip = forwarded?.split(',')[0] || realIp || req.connection.remoteAddress;
        return ip?.replace('::ffff:', '') || 'unknown';
    }
    async trackRequest(req, ipAddress, userAgent) {
        try {
            await this.detectSuspiciousRequest(req, ipAddress, userAgent);
            if (req.path.startsWith('/api/v1/')) {
                await this.trackApiUsage(req, ipAddress, userAgent);
            }
        }
        catch (error) {
            this.logger.warn('Failed to track request:', error);
        }
    }
    async trackResponse(res, req) {
        try {
            const { duration, ipAddress, userAgent } = res.locals.activityTracking;
            if (duration > 5000) {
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
            if (res.statusCode >= 400) {
                await this.trackErrorResponse(req, res, ipAddress, userAgent);
            }
        }
        catch (error) {
            this.logger.warn('Failed to track response:', error);
        }
    }
    async detectSuspiciousRequest(req, ipAddress, userAgent) {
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
        const clientIdentifier = `${ipAddress}:${req.path}`;
    }
    async trackApiUsage(req, ipAddress, userAgent) {
        const sensitiveEndpoints = [
            '/api/v1/admin',
            '/api/v1/users',
            '/api/v1/auctions',
            '/api/v1/trading',
        ];
        const isSensitiveEndpoint = sensitiveEndpoints.some(endpoint => req.path.startsWith(endpoint));
        if (isSensitiveEndpoint) {
            this.logger.debug(`Sensitive endpoint access: ${req.method} ${req.path} from ${ipAddress}`);
        }
    }
    async trackErrorResponse(req, res, ipAddress, userAgent) {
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
};
exports.ActivityTrackingMiddleware = ActivityTrackingMiddleware;
exports.ActivityTrackingMiddleware = ActivityTrackingMiddleware = ActivityTrackingMiddleware_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_activity_service_1.UserActivityService])
], ActivityTrackingMiddleware);
//# sourceMappingURL=activity-tracking.middleware.js.map