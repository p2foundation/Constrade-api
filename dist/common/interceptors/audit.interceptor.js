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
var AuditInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const prisma_service_1 = require("../../prisma/prisma.service");
const winston_logger_service_1 = require("../services/winston-logger.service");
let AuditInterceptor = AuditInterceptor_1 = class AuditInterceptor {
    prisma;
    logger = new common_1.Logger(AuditInterceptor_1.name);
    winstonLogger;
    constructor(prisma) {
        this.prisma = prisma;
        this.winstonLogger = new winston_logger_service_1.WinstonLoggerService('AUDIT');
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const startTime = Date.now();
        const method = request.method;
        const url = request.url;
        const ip = this.getClientIp(request);
        const userAgent = request.headers['user-agent'] || 'unknown';
        const correlationId = request.correlationId;
        return next.handle().pipe((0, operators_1.tap)({
            next: async (data) => {
                const duration = Date.now() - startTime;
                if (this.isSensitiveOperation(method, url)) {
                    const auditData = {
                        action: `${method} ${url}`,
                        userId: user?.id,
                        entityType: this.extractEntityType(url),
                        entityId: this.extractEntityId(url, data),
                        ip,
                        userAgent,
                        correlationId,
                        severity: this.getSeverity(method, url),
                        newValue: {
                            role: user?.role,
                            email: user?.email,
                            status: 'SUCCESS',
                            duration,
                        },
                    };
                    this.winstonLogger.logAudit(auditData);
                    if (auditData.severity === 'CRITICAL' || auditData.severity === 'HIGH') {
                        await this.logToDatabase(auditData);
                    }
                }
            },
            error: async (error) => {
                const duration = Date.now() - startTime;
                if (this.isSensitiveOperation(method, url)) {
                    const auditData = {
                        action: `${method} ${url}`,
                        userId: user?.id,
                        entityType: this.extractEntityType(url),
                        entityId: this.extractEntityId(url, null),
                        ip,
                        userAgent,
                        correlationId,
                        severity: 'HIGH',
                        newValue: {
                            role: user?.role,
                            email: user?.email,
                            status: 'FAILED',
                            duration,
                            error: error.message,
                            statusCode: error.status || error.statusCode || 500,
                        },
                    };
                    this.winstonLogger.logAudit(auditData);
                    await this.logToDatabase(auditData);
                }
            },
        }));
    }
    isSensitiveOperation(method, url) {
        const sensitivePatterns = [
            '/admin/',
            '/auth/login',
            '/auth/register',
            '/users/.*/role',
            '/users/.*/status',
            '/users/.*/activate',
            '/users/.*/suspend',
            '/users/.*/deactivate',
            '/bog/',
            '/auctions/bid',
            '/auctions/.*/results',
            '/auctions/.*/open',
            '/auctions/.*/close',
            '/payment',
            '/kyc/.*/approve',
            '/kyc/.*/reject',
            '/trading/orders',
            '/contracts/generate',
            '/settlements',
        ];
        return sensitivePatterns.some(pattern => new RegExp(pattern).test(url));
    }
    getSeverity(method, url) {
        if (url.includes('/admin/users') && ['PUT', 'DELETE'].includes(method))
            return 'CRITICAL';
        if (url.includes('/results') || url.includes('/process'))
            return 'CRITICAL';
        if (url.includes('/payment') && method === 'POST')
            return 'CRITICAL';
        if (url.includes('/settlements') && method === 'POST')
            return 'CRITICAL';
        if (url.includes('/admin/'))
            return 'HIGH';
        if (url.includes('/bog/'))
            return 'HIGH';
        if (url.includes('/kyc/approve') || url.includes('/kyc/reject'))
            return 'HIGH';
        if (url.includes('/auctions/bid'))
            return 'MEDIUM';
        if (url.includes('/trading/orders'))
            return 'MEDIUM';
        return 'LOW';
    }
    extractEntityType(url) {
        if (url.includes('/auctions'))
            return 'Auction';
        if (url.includes('/bids') || url.includes('/bid'))
            return 'Bid';
        if (url.includes('/users'))
            return 'User';
        if (url.includes('/payments'))
            return 'Payment';
        if (url.includes('/settlements'))
            return 'Settlement';
        if (url.includes('/kyc'))
            return 'KYC';
        if (url.includes('/trading'))
            return 'Trade';
        if (url.includes('/contracts'))
            return 'Contract';
        return 'Unknown';
    }
    extractEntityId(url, data) {
        const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
        const match = url.match(uuidPattern);
        if (match)
            return match[0];
        if (data?.id)
            return data.id;
        if (data?.auction?.id)
            return data.auction.id;
        if (data?.bid?.id)
            return data.bid.id;
        if (data?.order?.id)
            return data.order.id;
        return 'unknown';
    }
    async logToDatabase(data) {
        try {
            await this.prisma.auditLog.create({
                data: {
                    userId: data.userId || undefined,
                    action: data.action,
                    entityType: data.entityType,
                    entityId: data.entityId,
                    newValue: data.newValue ? JSON.stringify(data.newValue) : undefined,
                    ipAddress: data.ip,
                    userAgent: data.userAgent,
                },
            });
        }
        catch (error) {
            this.logger.error(`Failed to log audit to database: ${error.message}`);
        }
    }
    getClientIp(request) {
        return (request.headers['x-forwarded-for']?.split(',')[0].trim() ||
            request.headers['x-real-ip'] ||
            request.connection?.remoteAddress ||
            request.socket?.remoteAddress ||
            request.ip ||
            'unknown');
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = AuditInterceptor_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map