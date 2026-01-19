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
var AuditService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditService = exports.AuditAction = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
var AuditAction;
(function (AuditAction) {
    AuditAction["BID_CREATE"] = "BID_CREATE";
    AuditAction["BID_UPDATE"] = "BID_UPDATE";
    AuditAction["BID_CANCEL"] = "BID_CANCEL";
    AuditAction["BID_ALLOCATE"] = "BID_ALLOCATE";
    AuditAction["BID_REJECT"] = "BID_REJECT";
    AuditAction["AUCTION_CREATE"] = "AUCTION_CREATE";
    AuditAction["AUCTION_UPDATE"] = "AUCTION_UPDATE";
    AuditAction["AUCTION_OPEN"] = "AUCTION_OPEN";
    AuditAction["AUCTION_CLOSE"] = "AUCTION_CLOSE";
    AuditAction["AUCTION_RESULTS_PROCESS"] = "AUCTION_RESULTS_PROCESS";
    AuditAction["ALLOCATION_CREATE"] = "ALLOCATION_CREATE";
    AuditAction["ALLOCATION_UPDATE"] = "ALLOCATION_UPDATE";
    AuditAction["ALLOCATION_CONFIRM"] = "ALLOCATION_CONFIRM";
    AuditAction["SETTLEMENT_CREATE"] = "SETTLEMENT_CREATE";
    AuditAction["SETTLEMENT_BATCH_CREATE"] = "SETTLEMENT_BATCH_CREATE";
    AuditAction["SETTLEMENT_CSD_GENERATE"] = "SETTLEMENT_CSD_GENERATE";
    AuditAction["SETTLEMENT_CSD_UPLOAD"] = "SETTLEMENT_CSD_UPLOAD";
    AuditAction["SETTLEMENT_CONFIRM"] = "SETTLEMENT_CONFIRM";
    AuditAction["SETTLEMENT_HOLDING_CREATE"] = "SETTLEMENT_HOLDING_CREATE";
    AuditAction["PAYMENT_INITIATE"] = "PAYMENT_INITIATE";
    AuditAction["PAYMENT_VERIFY"] = "PAYMENT_VERIFY";
    AuditAction["PAYMENT_CONFIRM"] = "PAYMENT_CONFIRM";
    AuditAction["PAYMENT_REJECT"] = "PAYMENT_REJECT";
    AuditAction["PAYMENT_EVIDENCE_UPLOAD"] = "PAYMENT_EVIDENCE_UPLOAD";
    AuditAction["PD_SUBMISSION_CREATE"] = "PD_SUBMISSION_CREATE";
    AuditAction["PD_SUBMISSION_SUBMIT"] = "PD_SUBMISSION_SUBMIT";
    AuditAction["PD_SUBMISSION_CONFIRM"] = "PD_SUBMISSION_CONFIRM";
    AuditAction["USER_CREATE"] = "USER_CREATE";
    AuditAction["USER_UPDATE"] = "USER_UPDATE";
    AuditAction["USER_ROLE_UPDATE"] = "USER_ROLE_UPDATE";
    AuditAction["USER_SUSPEND"] = "USER_SUSPEND";
    AuditAction["USER_ACTIVATE"] = "USER_ACTIVATE";
    AuditAction["USER_DEACTIVATE"] = "USER_DEACTIVATE";
    AuditAction["USER_DELETE"] = "USER_DELETE";
    AuditAction["KYC_SUBMIT"] = "KYC_SUBMIT";
    AuditAction["KYC_APPROVE"] = "KYC_APPROVE";
    AuditAction["KYC_REJECT"] = "KYC_REJECT";
    AuditAction["KYC_REQUEST_INFO"] = "KYC_REQUEST_INFO";
    AuditAction["KYC_DOCUMENT_UPLOAD"] = "KYC_DOCUMENT_UPLOAD";
    AuditAction["KYC_DOCUMENT_REUPLOAD"] = "KYC_DOCUMENT_REUPLOAD";
    AuditAction["KYC_DOCUMENT_DELETE"] = "KYC_DOCUMENT_DELETE";
    AuditAction["SECURITY_LOGIN"] = "SECURITY_LOGIN";
    AuditAction["SECURITY_LOGOUT"] = "SECURITY_LOGOUT";
    AuditAction["SECURITY_LOGIN_FAILED"] = "SECURITY_LOGIN_FAILED";
    AuditAction["SECURITY_ACCESS_DENIED"] = "SECURITY_ACCESS_DENIED";
    AuditAction["SECURITY_RATE_LIMIT_EXCEEDED"] = "SECURITY_RATE_LIMIT_EXCEEDED";
    AuditAction["SECURITY_SUSPICIOUS_ACTIVITY"] = "SECURITY_SUSPICIOUS_ACTIVITY";
})(AuditAction || (exports.AuditAction = AuditAction = {}));
let AuditService = AuditService_1 = class AuditService {
    prisma;
    logger = new common_1.Logger(AuditService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async log(data) {
        try {
            await this.prisma.auditLog.create({
                data: {
                    userId: data.userId,
                    action: data.action,
                    entityType: data.entityType,
                    entityId: data.entityId,
                    oldValue: data.oldValue ? JSON.stringify(data.oldValue) : undefined,
                    newValue: data.newValue ? JSON.stringify(data.newValue) : undefined,
                    ipAddress: data.ipAddress,
                    userAgent: data.userAgent,
                },
            });
            if (data.severity === 'CRITICAL' || data.severity === 'HIGH') {
                this.logger.warn(`🔴 CRITICAL AUDIT: ${data.action} by ${data.userId} on ${data.entityType}:${data.entityId}`, data.metadata);
            }
        }
        catch (error) {
            this.logger.error(`Failed to create audit log: ${error.message}`, error.stack);
        }
    }
    async logBidOperation(userId, action, bidId, data) {
        await this.log({
            userId,
            action,
            entityType: 'Bid',
            entityId: bidId,
            newValue: {
                auctionId: data.auctionId,
                amount: data.amount,
                type: data.type,
                status: data.status,
            },
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            metadata: data.metadata,
            severity: 'HIGH',
        });
    }
    async logAllocationOperation(userId, action, allotmentId, data) {
        await this.log({
            userId,
            action,
            entityType: 'Allotment',
            entityId: allotmentId,
            newValue: {
                bidId: data.bidId,
                auctionId: data.auctionId,
                allocatedAmount: data.allocatedAmount,
                clearingYield: data.clearingYield,
            },
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            metadata: data.metadata,
            severity: 'CRITICAL',
        });
    }
    async logSettlementOperation(userId, action, settlementId, data) {
        await this.log({
            userId,
            action,
            entityType: 'Settlement',
            entityId: settlementId,
            newValue: {
                batchId: data.batchId,
                amount: data.amount,
                status: data.status,
            },
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            metadata: data.metadata,
            severity: 'CRITICAL',
        });
    }
    async logPaymentOperation(userId, action, transactionId, data) {
        await this.log({
            userId,
            action,
            entityType: 'Transaction',
            entityId: transactionId,
            newValue: {
                amount: data.amount,
                type: data.type,
                status: data.status,
                reference: data.reference,
            },
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            metadata: data.metadata,
            severity: 'CRITICAL',
        });
    }
    async logSecurityEvent(userId, action, data) {
        await this.log({
            userId: userId || 'SYSTEM',
            action,
            entityType: 'Security',
            entityId: 'N/A',
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            metadata: {
                description: data.description,
                ...data.metadata,
            },
            severity: data.severity || 'HIGH',
        });
    }
};
exports.AuditService = AuditService;
exports.AuditService = AuditService = AuditService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditService);
//# sourceMappingURL=audit.service.js.map