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
var PaymentVerificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentVerificationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notification_service_1 = require("../notification/notification.service");
const verify_payment_dto_1 = require("./dto/verify-payment.dto");
let PaymentVerificationService = PaymentVerificationService_1 = class PaymentVerificationService {
    prisma;
    notificationService;
    logger = new common_1.Logger(PaymentVerificationService_1.name);
    MAKER_CHECKER_THRESHOLD = 100000;
    constructor(prisma, notificationService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
    }
    async uploadPaymentEvidence(userId, dto) {
        const transaction = await this.prisma.transaction.findUnique({
            where: { reference: dto.reference },
            include: { user: true },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.userId !== userId) {
            throw new common_1.ForbiddenException('You can only upload evidence for your own transactions');
        }
        if (transaction.status !== 'PENDING') {
            throw new common_1.BadRequestException('Can only upload evidence for pending transactions');
        }
        const updatedTransaction = await this.prisma.transaction.update({
            where: { id: transaction.id },
            data: {
                metadata: {
                    ...(transaction.metadata && typeof transaction.metadata === 'object'
                        ? transaction.metadata
                        : {}),
                    paymentEvidence: {
                        type: dto.evidenceType,
                        description: dto.description,
                        fileUrl: dto.fileUrl,
                        uploadedAt: new Date().toISOString(),
                        uploadedBy: userId,
                    },
                    verificationStatus: verify_payment_dto_1.PaymentVerificationStatus.PENDING,
                },
            },
        });
        await this.notifyAdminsOfPaymentEvidence(transaction);
        this.logger.log(`Payment evidence uploaded for transaction ${dto.reference} by user ${userId}`);
        return {
            transaction: updatedTransaction,
            message: 'Payment evidence uploaded successfully. Admin will review shortly.',
        };
    }
    async verifyPaymentManually(verifiedBy, dto, isChecker = false) {
        const transaction = await this.prisma.transaction.findUnique({
            where: { reference: dto.reference },
            include: {
                user: true,
                bid: true,
                auction: true,
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== 'PENDING') {
            throw new common_1.BadRequestException(`Transaction is already ${transaction.status.toLowerCase()}`);
        }
        const requiresChecker = dto.requiresChecker ?? transaction.amount >= this.MAKER_CHECKER_THRESHOLD;
        const metadata = transaction.metadata && typeof transaction.metadata === 'object'
            ? transaction.metadata
            : {};
        if (requiresChecker && !isChecker) {
            const updatedTransaction = await this.prisma.transaction.update({
                where: { id: transaction.id },
                data: {
                    metadata: {
                        ...metadata,
                        verificationStatus: verify_payment_dto_1.PaymentVerificationStatus.PENDING,
                        verificationMethod: verify_payment_dto_1.PaymentVerificationMethod.MANUAL,
                        makerVerification: {
                            verifiedBy,
                            verifiedAt: new Date().toISOString(),
                            notes: dto.notes,
                            verificationData: dto.verificationData,
                        },
                        requiresChecker: true,
                    },
                },
            });
            await this.notifyCheckersForApproval(transaction, verifiedBy);
            this.logger.log(`Maker verification recorded for ${dto.reference} by ${verifiedBy}. Awaiting checker approval.`);
            return {
                transaction: updatedTransaction,
                message: 'Verification recorded. Awaiting checker approval.',
                requiresChecker: true,
            };
        }
        const verificationData = {
            verifiedBy,
            verifiedAt: new Date().toISOString(),
            method: verify_payment_dto_1.PaymentVerificationMethod.MANUAL,
            notes: dto.notes,
            verificationData: dto.verificationData,
            isChecker,
        };
        if (isChecker && typeof metadata === 'object' && metadata !== null && !Array.isArray(metadata) && 'makerVerification' in metadata) {
            verificationData['makerVerification'] = metadata.makerVerification;
        }
        const updatedTransaction = await this.prisma.transaction.update({
            where: { id: transaction.id },
            data: {
                status: 'COMPLETED',
                processedAt: new Date(),
                metadata: {
                    ...metadata,
                    verificationStatus: verify_payment_dto_1.PaymentVerificationStatus.VERIFIED,
                    verificationMethod: verify_payment_dto_1.PaymentVerificationMethod.MANUAL,
                    verification: verificationData,
                },
            },
        });
        await this.processVerifiedPayment(updatedTransaction);
        await this.notificationService.sendPaymentConfirmationNotification(transaction.userId, transaction.amount, transaction.reference);
        this.logger.log(`Payment ${dto.reference} verified manually by ${verifiedBy}${isChecker ? ' (checker)' : ''}`);
        return {
            transaction: updatedTransaction,
            message: 'Payment verified successfully',
        };
    }
    async verifyPaymentAutomatically(reference, webhookData, provider = 'PAYMENT_GATEWAY') {
        const transaction = await this.prisma.transaction.findUnique({
            where: { reference },
            include: {
                user: true,
                bid: true,
                auction: true,
            },
        });
        if (!transaction) {
            this.logger.warn(`Transaction not found for automatic verification: ${reference}`);
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== 'PENDING') {
            this.logger.warn(`Attempted automatic verification of non-pending transaction: ${reference}`);
            return transaction;
        }
        const metadata = transaction.metadata && typeof transaction.metadata === 'object'
            ? transaction.metadata
            : {};
        const updatedTransaction = await this.prisma.transaction.update({
            where: { id: transaction.id },
            data: {
                status: 'COMPLETED',
                processedAt: new Date(),
                metadata: {
                    ...metadata,
                    verificationStatus: verify_payment_dto_1.PaymentVerificationStatus.VERIFIED,
                    verificationMethod: verify_payment_dto_1.PaymentVerificationMethod.AUTOMATIC,
                    verification: {
                        verifiedAt: new Date().toISOString(),
                        method: verify_payment_dto_1.PaymentVerificationMethod.AUTOMATIC,
                        provider,
                        webhookData,
                    },
                },
            },
        });
        await this.processVerifiedPayment(updatedTransaction);
        await this.notificationService.sendPaymentConfirmationNotification(transaction.userId, transaction.amount, transaction.reference);
        this.logger.log(`Payment ${reference} verified automatically via ${provider}`);
        return updatedTransaction;
    }
    async rejectPayment(rejectedBy, dto) {
        const transaction = await this.prisma.transaction.findUnique({
            where: { reference: dto.reference },
            include: { user: true },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== 'PENDING') {
            throw new common_1.BadRequestException('Can only reject pending transactions');
        }
        const metadata = transaction.metadata && typeof transaction.metadata === 'object'
            ? transaction.metadata
            : {};
        const updatedTransaction = await this.prisma.transaction.update({
            where: { id: transaction.id },
            data: {
                status: 'FAILED',
                metadata: {
                    ...metadata,
                    verificationStatus: verify_payment_dto_1.PaymentVerificationStatus.REJECTED,
                    rejection: {
                        rejectedBy,
                        rejectedAt: new Date().toISOString(),
                        reason: dto.reason,
                    },
                },
            },
        });
        await this.prisma.notification.create({
            data: {
                userId: transaction.userId,
                title: 'Payment Rejected',
                message: `Your payment of ₵${transaction.amount} (Ref: ${transaction.reference}) was rejected. Reason: ${dto.reason}`,
                type: 'PAYMENT_REJECTED',
                actionUrl: `/payments/transaction/${transaction.reference}`,
            },
        });
        this.logger.log(`Payment ${dto.reference} rejected by ${rejectedBy}`);
        return updatedTransaction;
    }
    async getPendingVerifications(query) {
        const page = query.page || 1;
        const limit = query.limit || 20;
        const skip = (page - 1) * limit;
        const where = {
            status: 'PENDING',
        };
        if (query.status) {
            where.metadata = {
                path: ['verificationStatus'],
                equals: query.status,
            };
        }
        const [transactions, total] = await Promise.all([
            this.prisma.transaction.findMany({
                where,
                include: {
                    user: {
                        select: {
                            id: true,
                            email: true,
                            firstName: true,
                            lastName: true,
                            phone: true,
                        },
                    },
                    bid: {
                        include: {
                            auction: {
                                include: {
                                    security: true,
                                },
                            },
                        },
                    },
                    auction: {
                        include: {
                            security: true,
                        },
                    },
                    bankAccount: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
                skip,
                take: limit,
            }),
            this.prisma.transaction.count({ where }),
        ]);
        return {
            transactions,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getVerificationDetails(reference) {
        const transaction = await this.prisma.transaction.findUnique({
            where: { reference },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                    },
                },
                bid: {
                    include: {
                        auction: {
                            include: {
                                security: true,
                            },
                        },
                    },
                },
                auction: {
                    include: {
                        security: true,
                    },
                },
                bankAccount: true,
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        const metadata = transaction.metadata && typeof transaction.metadata === 'object' && !Array.isArray(transaction.metadata)
            ? transaction.metadata
            : {};
        return {
            transaction,
            verificationStatus: metadata.verificationStatus || verify_payment_dto_1.PaymentVerificationStatus.PENDING,
            verificationMethod: metadata.verificationMethod,
            paymentEvidence: metadata.paymentEvidence,
            verification: metadata.verification,
            makerVerification: metadata.makerVerification,
            rejection: metadata.rejection,
            requiresChecker: metadata.requiresChecker || false,
        };
    }
    async processVerifiedPayment(transaction) {
        if (transaction.bidId) {
            await this.prisma.bid.update({
                where: { id: transaction.bidId },
                data: { status: 'PAID' },
            });
        }
        this.logger.log(`Processed verified payment for transaction ${transaction.reference}`);
    }
    async notifyAdminsOfPaymentEvidence(transaction) {
        const admins = await this.prisma.user.findMany({
            where: {
                role: {
                    in: ['ADMIN', 'SUPER_ADMIN'],
                },
            },
        });
        const notifications = admins.map((admin) => ({
            userId: admin.id,
            title: 'Payment Evidence Uploaded',
            message: `User ${transaction.user.email} uploaded payment evidence for transaction ${transaction.reference} (₵${transaction.amount})`,
            type: 'PAYMENT_EVIDENCE',
            actionUrl: `/admin/payments/verify/${transaction.reference}`,
        }));
        await this.prisma.notification.createMany({
            data: notifications,
        });
    }
    async notifyCheckersForApproval(transaction, makerId) {
        const checkers = await this.prisma.user.findMany({
            where: {
                role: {
                    in: ['ADMIN', 'SUPER_ADMIN'],
                },
                id: {
                    not: makerId,
                },
            },
        });
        const notifications = checkers.map((checker) => ({
            userId: checker.id,
            title: 'Payment Verification Requires Checker Approval',
            message: `A payment of ₵${transaction.amount} (Ref: ${transaction.reference}) requires your approval as checker`,
            type: 'PAYMENT_CHECKER',
            actionUrl: `/admin/payments/verify/${transaction.reference}`,
        }));
        await this.prisma.notification.createMany({
            data: notifications,
        });
    }
};
exports.PaymentVerificationService = PaymentVerificationService;
exports.PaymentVerificationService = PaymentVerificationService = PaymentVerificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService])
], PaymentVerificationService);
//# sourceMappingURL=payment-verification.service.js.map