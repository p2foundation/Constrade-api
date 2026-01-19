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
var PaymentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notification_service_1 = require("../notification/notification.service");
const client_1 = require("@prisma/client");
const audit_service_1 = require("../common/services/audit.service");
let PaymentService = PaymentService_1 = class PaymentService {
    prisma;
    notificationService;
    auditService;
    logger = new common_1.Logger(PaymentService_1.name);
    constructor(prisma, notificationService, auditService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }
    async initiatePayment(userId, createPaymentDto) {
        const { amount, type, paymentMethod, bankAccountId, metadata } = createPaymentDto;
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (bankAccountId) {
            const bankAccount = await this.prisma.bankAccount.findFirst({
                where: {
                    id: bankAccountId,
                    userId,
                },
            });
            if (!bankAccount) {
                throw new common_1.NotFoundException('Bank account not found');
            }
        }
        const reference = this.generateTransactionReference();
        const transaction = await this.prisma.transaction.create({
            data: {
                userId,
                type,
                amount,
                reference,
                status: 'PENDING',
                description: this.getTransactionDescription(type),
                metadata: metadata || {},
                bankAccountId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
                bankAccount: {
                    select: {
                        id: true,
                        bankName: true,
                        accountNumber: true,
                    },
                },
            },
        });
        let paymentResult;
        switch (paymentMethod) {
            case 'MOBILE_MONEY':
                paymentResult = await this.initiateMobileMoneyPayment(transaction);
                break;
            case 'BANK_TRANSFER':
                paymentResult = await this.initiateBankTransfer(transaction);
                break;
            default:
                throw new common_1.BadRequestException('Invalid payment method');
        }
        await this.auditService.logPaymentOperation(userId, audit_service_1.AuditAction.PAYMENT_INITIATE, transaction.id, {
            amount,
            type: type.toString(),
            status: 'PENDING',
            reference,
            metadata: {
                paymentMethod,
                bankAccountId,
            },
        });
        this.logger.log(`Initiated ${paymentMethod} payment of ₵${amount} for user ${userId}`);
        return {
            transaction,
            paymentResult,
        };
    }
    async confirmPayment(reference, paymentData) {
        const transaction = await this.prisma.transaction.findUnique({
            where: { reference },
            include: {
                user: true,
                bid: true,
                auction: true,
                holding: true,
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== 'PENDING') {
            throw new common_1.BadRequestException('Transaction is not in pending state');
        }
        const updatedTransaction = await this.prisma.transaction.update({
            where: { id: transaction.id },
            data: {
                status: 'COMPLETED',
                processedAt: new Date(),
                metadata: {
                    ...(transaction.metadata && typeof transaction.metadata === 'object' ? transaction.metadata : {}),
                    paymentConfirmation: paymentData,
                },
            },
        });
        await this.processCompletedTransaction(updatedTransaction);
        await this.notificationService.sendPaymentConfirmationNotification(transaction.userId, transaction.amount, transaction.reference);
        await this.auditService.logPaymentOperation(transaction.userId, audit_service_1.AuditAction.PAYMENT_CONFIRM, transaction.id, {
            amount: transaction.amount,
            type: transaction.type.toString(),
            status: 'COMPLETED',
            reference,
            metadata: {
                paymentData,
                processedAt: new Date().toISOString(),
            },
        });
        this.logger.log(`Confirmed payment ${reference} for user ${transaction.userId}`);
        return updatedTransaction;
    }
    async failPayment(reference, reason) {
        const transaction = await this.prisma.transaction.findUnique({
            where: { reference },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        const updatedTransaction = await this.prisma.transaction.update({
            where: { id: transaction.id },
            data: {
                status: 'FAILED',
                metadata: {
                    ...(transaction.metadata && typeof transaction.metadata === 'object' ? transaction.metadata : {}),
                    failureReason: reason,
                },
            },
        });
        this.logger.log(`Failed payment ${reference}: ${reason}`);
        return updatedTransaction;
    }
    async getUserTransactions(userId, status) {
        return this.prisma.transaction.findMany({
            where: {
                userId,
                ...(status && { status }),
            },
            include: {
                security: {
                    select: {
                        id: true,
                        name: true,
                        code: true,
                    },
                },
                bankAccount: {
                    select: {
                        id: true,
                        bankName: true,
                        accountNumber: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async getTransactionByReference(reference) {
        const transaction = await this.prisma.transaction.findUnique({
            where: { reference },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
                security: true,
                bankAccount: true,
                bid: true,
                auction: true,
                holding: true,
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        return transaction;
    }
    async processRefund(transactionId, reason) {
        const transaction = await this.prisma.transaction.findUnique({
            where: { id: transactionId },
            include: {
                user: true,
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== 'COMPLETED') {
            throw new common_1.BadRequestException('Only completed transactions can be refunded');
        }
        const refundReference = this.generateTransactionReference();
        const refundTransaction = await this.prisma.transaction.create({
            data: {
                userId: transaction.userId,
                type: client_1.TransactionType.REFUND,
                amount: transaction.amount,
                reference: refundReference,
                status: 'PENDING',
                description: `Refund for transaction ${transaction.reference}`,
                metadata: {
                    originalTransactionId: transaction.id,
                    refundReason: reason,
                },
                bankAccountId: transaction.bankAccountId,
            },
        });
        await this.confirmPayment(refundReference, { refundProcessed: true });
        this.logger.log(`Processed refund of ₵${transaction.amount} for transaction ${transaction.reference}`);
        return refundTransaction;
    }
    async getPaymentMethods() {
        return {
            mobileMoney: {
                providers: ['MTN', 'VODAFONE', 'AIRTELTIGO'],
                enabled: true,
                limits: {
                    min: 1,
                    max: 50000,
                },
            },
            bankTransfer: {
                enabled: true,
                limits: {
                    min: 100,
                    max: 10000000,
                },
                banks: [
                    'GCB Bank',
                    'Ecobank Ghana',
                    'Standard Chartered Ghana',
                    'Barclays Ghana',
                    'CAL Bank',
                    'Fidelity Bank',
                    'Zenith Bank',
                    'UBA Ghana',
                    'Access Bank',
                    'Guaranty Trust Bank',
                ],
            },
        };
    }
    async reconcilePayments() {
        const thirtyMinutesAgo = new Date();
        thirtyMinutesAgo.setMinutes(thirtyMinutesAgo.getMinutes() - 30);
        const pendingPayments = await this.prisma.transaction.findMany({
            where: {
                status: 'PENDING',
                createdAt: {
                    lte: thirtyMinutesAgo,
                },
            },
            include: {
                user: true,
            },
        });
        const reconciliationResults = [];
        for (const payment of pendingPayments) {
            const paymentStatus = await this.checkExternalPaymentStatus(payment.reference);
            if (paymentStatus.status === 'SUCCESS') {
                await this.confirmPayment(payment.reference, paymentStatus);
                reconciliationResults.push({
                    reference: payment.reference,
                    action: 'CONFIRMED',
                });
            }
            else if (paymentStatus.status === 'FAILED') {
                await this.failPayment(payment.reference, paymentStatus.reason || 'Payment failed');
                reconciliationResults.push({
                    reference: payment.reference,
                    action: 'FAILED',
                    reason: paymentStatus.reason || undefined,
                });
            }
        }
        this.logger.log(`Reconciled ${pendingPayments.length} pending payments`);
        return {
            processed: pendingPayments.length,
            results: reconciliationResults,
        };
    }
    async initiateMobileMoneyPayment(transaction) {
        const paymentData = {
            provider: 'MTN',
            phoneNumber: transaction.user.phone,
            amount: transaction.amount,
            reference: transaction.reference,
            callbackUrl: `${process.env.BASE_URL}/api/payments/webhook/mobile-money`,
        };
        return {
            status: 'INITIATED',
            provider: paymentData.provider,
            reference: transaction.reference,
            instructions: 'Please approve the payment request on your phone',
        };
    }
    async initiateBankTransfer(transaction) {
        const paymentData = {
            accountName: 'Constant Capital Ghana Ltd',
            accountNumber: '1234567890',
            bankName: 'GCB Bank',
            amount: transaction.amount,
            reference: transaction.reference,
            description: `Payment for ${transaction.description}`,
        };
        return {
            status: 'PENDING_TRANSFER',
            bankDetails: paymentData,
            instructions: `Transfer ₵${transaction.amount} to the account below with reference ${transaction.reference}`,
        };
    }
    async processCompletedTransaction(transaction) {
        switch (transaction.type) {
            case client_1.TransactionType.BID:
                if (transaction.bidId) {
                    await this.prisma.bid.update({
                        where: { id: transaction.bidId },
                        data: { status: 'PAID' },
                    });
                }
                break;
            case client_1.TransactionType.DEPOSIT:
                break;
            case client_1.TransactionType.WITHDRAWAL:
                break;
            default:
                break;
        }
    }
    async checkExternalPaymentStatus(reference) {
        return {
            status: 'SUCCESS',
            reason: null,
        };
    }
    generateTransactionReference() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `GTD-${timestamp}-${random}`.toUpperCase();
    }
    getTransactionDescription(type) {
        const descriptions = {
            [client_1.TransactionType.DEPOSIT]: 'Account deposit',
            [client_1.TransactionType.WITHDRAWAL]: 'Account withdrawal',
            [client_1.TransactionType.BID]: 'Payment for auction bid',
            [client_1.TransactionType.REFUND]: 'Refund payment',
            [client_1.TransactionType.INTEREST_PAYMENT]: 'Interest payment',
            [client_1.TransactionType.MATURITY_PAYMENT]: 'Maturity payment',
            [client_1.TransactionType.FEE]: 'Service fee payment',
        };
        return descriptions[type] || 'Payment transaction';
    }
    async handleMobileMoneyWebhook(webhookData) {
        const { reference, status, transaction_id, amount } = webhookData;
        try {
            if (status === 'success') {
                await this.confirmPayment(reference, {
                    providerTransactionId: transaction_id,
                    webhookData,
                    provider: 'MOBILE_MONEY',
                });
            }
            else {
                await this.failPayment(reference, `Mobile money payment failed: ${status}`);
            }
            return { received: true };
        }
        catch (error) {
            this.logger.error(`Failed to process mobile money webhook for ${reference}`, error);
            throw error;
        }
    }
    async handleBankTransferWebhook(webhookData) {
        const { reference, status, transaction_id, amount } = webhookData;
        try {
            if (status === 'success' || status === 'completed') {
                await this.confirmPayment(reference, {
                    providerTransactionId: transaction_id,
                    webhookData,
                    provider: 'BANK_TRANSFER',
                });
            }
            else {
                await this.failPayment(reference, `Bank transfer failed: ${status}`);
            }
            return { received: true };
        }
        catch (error) {
            this.logger.error(`Failed to process bank transfer webhook for ${reference}`, error);
            throw error;
        }
    }
    async getPaymentStatistics() {
        const [totalTransactions, completedTransactions, pendingTransactions, failedTransactions, totalVolume,] = await Promise.all([
            this.prisma.transaction.count(),
            this.prisma.transaction.count({ where: { status: 'COMPLETED' } }),
            this.prisma.transaction.count({ where: { status: 'PENDING' } }),
            this.prisma.transaction.count({ where: { status: 'FAILED' } }),
            this.prisma.transaction.aggregate({
                where: { status: 'COMPLETED' },
                _sum: { amount: true },
            }),
        ]);
        return {
            totalTransactions,
            completedTransactions,
            pendingTransactions,
            failedTransactions,
            successRate: totalTransactions > 0 ? (completedTransactions / totalTransactions) * 100 : 0,
            totalVolume: totalVolume._sum.amount || 0,
        };
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = PaymentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService,
        audit_service_1.AuditService])
], PaymentService);
//# sourceMappingURL=payment.service.js.map