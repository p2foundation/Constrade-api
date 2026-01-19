"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var RateLimitGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitGuard = void 0;
const common_1 = require("@nestjs/common");
let RateLimitGuard = RateLimitGuard_1 = class RateLimitGuard {
    logger = new common_1.Logger(RateLimitGuard_1.name);
    rateLimitStore = new Map();
    defaultLimit = parseInt(process.env.RATE_LIMIT_MAX || '100', 10);
    defaultWindow = parseInt(process.env.RATE_LIMIT_WINDOW || '60', 10) * 1000;
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        if (request.path.startsWith('/health') || request.path.startsWith('/metrics')) {
            return true;
        }
        const identifier = this.getIdentifier(request);
        const limit = this.getLimitForPath(request.path);
        const window = this.defaultWindow;
        const now = Date.now();
        const entry = this.rateLimitStore.get(identifier);
        if (Math.random() < 0.01) {
            this.cleanupExpiredEntries(now);
        }
        if (!entry || entry.resetTime < now) {
            this.rateLimitStore.set(identifier, {
                count: 1,
                resetTime: now + window,
            });
            return true;
        }
        if (entry.count >= limit) {
            const userId = request.user?.id || 'anonymous';
            const ip = this.getClientIp(request);
            this.logger.warn(`🚫 Rate limit exceeded: User ${userId} from IP ${ip} on ${request.method} ${request.path}`);
            throw new common_1.HttpException({
                statusCode: common_1.HttpStatus.TOO_MANY_REQUESTS,
                message: 'Too many requests. Please try again later.',
                error: 'Too Many Requests',
                retryAfter: Math.ceil((entry.resetTime - now) / 1000),
            }, common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
        entry.count++;
        return true;
    }
    getIdentifier(request) {
        return request.user?.id || this.getClientIp(request);
    }
    getClientIp(request) {
        return (request.headers['x-forwarded-for']?.toString().split(',')[0] ||
            request.headers['x-real-ip']?.toString() ||
            request.ip ||
            request.socket.remoteAddress ||
            'unknown');
    }
    getLimitForPath(path) {
        if (path.includes('/auth/login') || path.includes('/auth/register')) {
            return 5;
        }
        if (path.includes('/admin')) {
            return 50;
        }
        if (path.includes('/payment') || path.includes('/bid')) {
            return 20;
        }
        return this.defaultLimit;
    }
    cleanupExpiredEntries(now) {
        for (const [key, entry] of this.rateLimitStore.entries()) {
            if (entry.resetTime < now) {
                this.rateLimitStore.delete(key);
            }
        }
    }
};
exports.RateLimitGuard = RateLimitGuard;
exports.RateLimitGuard = RateLimitGuard = RateLimitGuard_1 = __decorate([
    (0, common_1.Injectable)()
], RateLimitGuard);
//# sourceMappingURL=rate-limit.guard.js.map