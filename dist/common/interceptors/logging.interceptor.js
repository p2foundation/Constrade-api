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
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const winston_logger_service_1 = require("../services/winston-logger.service");
function redact(obj) {
    try {
        const clone = JSON.parse(JSON.stringify(obj ?? {}));
        const redactKeys = [
            'password',
            'refreshToken',
            'accessToken',
            'authorization',
            'token',
            'secret',
            'apiKey',
            'api_key',
            'webhookSecret',
            'x-webhook-secret',
        ];
        const walk = (o) => {
            if (!o || typeof o !== 'object')
                return;
            for (const k of Object.keys(o)) {
                if (redactKeys.some(key => k.toLowerCase().includes(key.toLowerCase()))) {
                    o[k] = '[REDACTED]';
                }
                else if (typeof o[k] === 'object') {
                    walk(o[k]);
                }
            }
        };
        walk(clone);
        return clone;
    }
    catch {
        return {};
    }
}
function getClientIp(req) {
    return (req.headers['x-forwarded-for']?.split(',')[0].trim() ||
        req.headers['x-real-ip'] ||
        req.connection?.remoteAddress ||
        req.socket?.remoteAddress ||
        req.ip ||
        'unknown');
}
function truncateForLog(data, maxLength = 1000) {
    const str = JSON.stringify(data);
    if (str.length <= maxLength)
        return data;
    return `${str.substring(0, maxLength)}... [TRUNCATED ${str.length - maxLength} chars]`;
}
let LoggingInterceptor = class LoggingInterceptor {
    logger = new common_1.Logger('HTTP');
    winstonLogger;
    constructor() {
        this.winstonLogger = new winston_logger_service_1.WinstonLoggerService('HTTP');
    }
    intercept(context, next) {
        const req = context.switchToHttp().getRequest();
        const { method, url, headers, query, body, user, correlationId } = req || {};
        const start = Date.now();
        const ip = getClientIp(req);
        const userAgent = headers?.['user-agent'] || 'unknown';
        const userId = user?.id || user?.sub;
        const isImportantEndpoint = this.isImportantEndpoint(method, url);
        if (isImportantEndpoint) {
            this.logger.log(`→ ${method} ${url} | User: ${userId || 'anonymous'} | IP: ${ip}${correlationId ? ` | CID: ${correlationId}` : ''}`);
        }
        return next.handle().pipe((0, operators_1.tap)({
            next: (data) => {
                const duration = Date.now() - start;
                const res = context.switchToHttp().getResponse();
                const statusCode = res.statusCode || 200;
                if (isImportantEndpoint || duration > 3000) {
                    this.logger.log(`← ${method} ${url} - ${statusCode} (${duration}ms)${userId ? ` | User: ${userId}` : ''}`);
                }
                this.winstonLogger.logHttp({
                    method,
                    url,
                    statusCode,
                    duration,
                    userId,
                    ip,
                    userAgent,
                    correlationId,
                    requestBody: redact(body),
                    responseBody: truncateForLog(redact(data), 500),
                });
            },
            error: (err) => {
                const duration = Date.now() - start;
                const status = err?.status || err?.statusCode || 500;
                this.logger.error(`✖ ${method} ${url} - ${status} (${duration}ms) | ${err?.message}${userId ? ` | User: ${userId}` : ''}${correlationId ? ` | CID: ${correlationId}` : ''}`);
                this.winstonLogger.logHttp({
                    method,
                    url,
                    statusCode: status,
                    duration,
                    userId,
                    ip,
                    userAgent,
                    correlationId,
                    requestBody: redact(body),
                    responseBody: truncateForLog(redact(err?.response), 500),
                    error: err?.message,
                });
            },
        }));
    }
    isImportantEndpoint(method, url) {
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
            return true;
        }
        const importantPatterns = [
            '/admin/',
            '/auth/',
            '/bog/',
            '/payments/',
            '/kyc/',
            '/auctions/bid',
            '/auctions/my-',
            '/trading/orders',
            '/trading/trades',
            '/portfolio',
            '/contracts',
            '/settlements',
        ];
        return importantPatterns.some(pattern => url.includes(pattern));
    }
};
exports.LoggingInterceptor = LoggingInterceptor;
exports.LoggingInterceptor = LoggingInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LoggingInterceptor);
//# sourceMappingURL=logging.interceptor.js.map