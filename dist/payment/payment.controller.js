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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const payment_service_1 = require("./payment.service");
const payment_verification_service_1 = require("./payment-verification.service");
const create_payment_dto_1 = require("./dto/create-payment.dto");
const at_guard_1 = require("../common/guards/at.guard");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const public_decorator_1 = require("../common/decorators/public.decorator");
let PaymentController = class PaymentController {
    paymentService;
    paymentVerificationService;
    constructor(paymentService, paymentVerificationService) {
        this.paymentService = paymentService;
        this.paymentVerificationService = paymentVerificationService;
    }
    initiatePayment(createPaymentDto, userId) {
        return this.paymentService.initiatePayment(userId, createPaymentDto);
    }
    getPaymentMethods() {
        return this.paymentService.getPaymentMethods();
    }
    getUserTransactions(userId, status) {
        return this.paymentService.getUserTransactions(userId, status);
    }
    getTransactionByReference(reference) {
        return this.paymentService.getTransactionByReference(reference);
    }
    processRefund(transactionId, reason) {
        return this.paymentService.processRefund(transactionId, reason);
    }
    reconcilePayments() {
        return this.paymentService.reconcilePayments();
    }
    getPaymentStatistics() {
        return this.paymentService.getPaymentStatistics();
    }
    async handleMobileMoneyWebhook(webhookData, webhookSecret) {
        this.validateWebhookSecret(webhookSecret);
        const { reference, status, transaction_id } = webhookData;
        if (status === 'success') {
            try {
                await this.paymentVerificationService.verifyPaymentAutomatically(reference, webhookData, 'MOBILE_MONEY');
            }
            catch (error) {
                return this.paymentService.handleMobileMoneyWebhook(webhookData);
            }
        }
        else {
            await this.paymentService.failPayment(reference, `Mobile money payment failed: ${status}`);
        }
        return { received: true };
    }
    async handleBankTransferWebhook(webhookData, webhookSecret) {
        this.validateWebhookSecret(webhookSecret);
        const { reference, status, transaction_id } = webhookData;
        if (status === 'success' || status === 'completed') {
            try {
                await this.paymentVerificationService.verifyPaymentAutomatically(reference, webhookData, 'BANK_TRANSFER');
            }
            catch (error) {
                return this.paymentService.handleBankTransferWebhook(webhookData);
            }
        }
        else {
            await this.paymentService.failPayment(reference, `Bank transfer failed: ${status}`);
        }
        return { received: true };
    }
    confirmPayment(reference, paymentData) {
        return this.paymentService.confirmPayment(reference, paymentData);
    }
    failPayment(reference, reason) {
        return this.paymentService.failPayment(reference, reason);
    }
    validateWebhookSecret(secret) {
        const expected = process.env.PAYMENT_WEBHOOK_SECRET;
        if (!expected) {
            return;
        }
        if (!secret || secret !== expected) {
            throw new common_1.ForbiddenException('Invalid webhook secret');
        }
    }
};
exports.PaymentController = PaymentController;
__decorate([
    (0, common_1.Post)('initiate'),
    (0, swagger_1.ApiOperation)({ summary: 'Initiate payment', description: 'Initiate a new payment via mobile money or bank transfer' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Payment initiated successfully' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_payment_dto_1.CreatePaymentDto, String]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "initiatePayment", null);
__decorate([
    (0, common_1.Get)('methods'),
    (0, swagger_1.ApiOperation)({ summary: 'Get payment methods', description: 'Get available payment methods (Mobile Money, Bank Transfer)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of available payment methods' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "getPaymentMethods", null);
__decorate([
    (0, common_1.Get)('transactions'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user transactions', description: 'Get payment transactions for the authenticated user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of user transactions' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "getUserTransactions", null);
__decorate([
    (0, common_1.Get)('transaction/:reference'),
    (0, swagger_1.ApiOperation)({ summary: 'Get transaction by reference', description: 'Get a specific transaction by its reference number' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Transaction details' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Transaction not found' }),
    __param(0, (0, common_1.Param)('reference')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "getTransactionByReference", null);
__decorate([
    (0, common_1.Post)('transaction/:transactionId/refund'),
    (0, swagger_1.ApiOperation)({ summary: 'Process refund (Admin)', description: 'Process a refund for a completed transaction' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Refund processed successfully' }),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('transactionId')),
    __param(1, (0, common_1.Body)('reason')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "processRefund", null);
__decorate([
    (0, common_1.Post)('reconcile'),
    (0, swagger_1.ApiOperation)({ summary: 'Reconcile payments (Admin)', description: 'Trigger payment reconciliation process' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Reconciliation completed' }),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "reconcilePayments", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, swagger_1.ApiOperation)({ summary: 'Get payment statistics (Admin)', description: 'Get payment volume and status statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment statistics' }),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "getPaymentStatistics", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('webhook/mobile-money'),
    (0, swagger_1.ApiOperation)({ summary: 'Mobile money webhook', description: 'Webhook endpoint for mobile money payment gateway callbacks' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Webhook received' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-webhook-secret')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "handleMobileMoneyWebhook", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('webhook/bank-transfer'),
    (0, swagger_1.ApiOperation)({ summary: 'Bank transfer webhook', description: 'Webhook endpoint for bank transfer payment gateway callbacks' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Webhook received' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-webhook-secret')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "handleBankTransferWebhook", null);
__decorate([
    (0, common_1.Post)('confirm/:reference'),
    (0, swagger_1.ApiOperation)({ summary: 'Confirm payment (Admin)', description: 'Manually confirm a pending payment' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment confirmed' }),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('reference')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "confirmPayment", null);
__decorate([
    (0, common_1.Post)('fail/:reference'),
    (0, swagger_1.ApiOperation)({ summary: 'Fail payment (Admin)', description: 'Mark a payment as failed with a reason' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment marked as failed' }),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('reference')),
    __param(1, (0, common_1.Body)('reason')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "failPayment", null);
exports.PaymentController = PaymentController = __decorate([
    (0, swagger_1.ApiTags)('Payments'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('payments'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [payment_service_1.PaymentService,
        payment_verification_service_1.PaymentVerificationService])
], PaymentController);
//# sourceMappingURL=payment.controller.js.map