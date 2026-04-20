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
exports.PaymentVerificationController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const payment_verification_service_1 = require("./payment-verification.service");
const verify_payment_dto_1 = require("./dto/verify-payment.dto");
const at_guard_1 = require("../common/guards/at.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
const public_decorator_1 = require("../common/decorators/public.decorator");
let PaymentVerificationController = class PaymentVerificationController {
    paymentVerificationService;
    constructor(paymentVerificationService) {
        this.paymentVerificationService = paymentVerificationService;
    }
    uploadPaymentEvidence(userId, dto) {
        return this.paymentVerificationService.uploadPaymentEvidence(userId, dto);
    }
    verifyPaymentManually(verifiedBy, dto) {
        return this.paymentVerificationService.verifyPaymentManually(verifiedBy, dto, false);
    }
    approveAsChecker(checkerId, dto) {
        return this.paymentVerificationService.verifyPaymentManually(checkerId, dto, true);
    }
    verifyPaymentAutomatically(reference, webhookData, provider, webhookSecret) {
        this.validateWebhookSecret(webhookSecret);
        return this.paymentVerificationService.verifyPaymentAutomatically(reference, webhookData, provider);
    }
    rejectPayment(rejectedBy, dto) {
        return this.paymentVerificationService.rejectPayment(rejectedBy, dto);
    }
    getPendingVerifications(query) {
        return this.paymentVerificationService.getPendingVerifications(query);
    }
    getVerificationDetails(reference) {
        return this.paymentVerificationService.getVerificationDetails(reference);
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
exports.PaymentVerificationController = PaymentVerificationController;
__decorate([
    (0, common_1.Post)('evidence/upload'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload payment evidence', description: 'Upload receipt or bank statement as payment evidence' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Evidence uploaded' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, verify_payment_dto_1.UploadPaymentEvidenceDto]),
    __metadata("design:returntype", void 0)
], PaymentVerificationController.prototype, "uploadPaymentEvidence", null);
__decorate([
    (0, common_1.Post)('verify/manual'),
    (0, swagger_1.ApiOperation)({ summary: 'Verify payment manually (Admin)', description: 'Manually verify a payment as the maker in maker-checker workflow' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment verified' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, verify_payment_dto_1.VerifyPaymentDto]),
    __metadata("design:returntype", void 0)
], PaymentVerificationController.prototype, "verifyPaymentManually", null);
__decorate([
    (0, common_1.Post)('verify/checker'),
    (0, swagger_1.ApiOperation)({ summary: 'Checker approval (Admin)', description: 'Approve payment as checker in maker-checker workflow' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment approved by checker' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, verify_payment_dto_1.VerifyPaymentDto]),
    __metadata("design:returntype", void 0)
], PaymentVerificationController.prototype, "approveAsChecker", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('verify/automatic'),
    (0, swagger_1.ApiOperation)({ summary: 'Automatic verification webhook', description: 'Webhook endpoint for automatic payment verification from payment providers' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Verification processed' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)('reference')),
    __param(1, (0, common_1.Body)('webhookData')),
    __param(2, (0, common_1.Body)('provider')),
    __param(3, (0, common_1.Headers)('x-webhook-secret')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String]),
    __metadata("design:returntype", void 0)
], PaymentVerificationController.prototype, "verifyPaymentAutomatically", null);
__decorate([
    (0, common_1.Post)('reject'),
    (0, swagger_1.ApiOperation)({ summary: 'Reject payment (Admin)', description: 'Reject a payment with a reason' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment rejected' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, verify_payment_dto_1.RejectPaymentDto]),
    __metadata("design:returntype", void 0)
], PaymentVerificationController.prototype, "rejectPayment", null);
__decorate([
    (0, common_1.Get)('pending'),
    (0, swagger_1.ApiOperation)({ summary: 'Get pending verifications (Admin)', description: 'Get all payments pending verification' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of pending verifications' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [verify_payment_dto_1.PaymentVerificationQueryDto]),
    __metadata("design:returntype", void 0)
], PaymentVerificationController.prototype, "getPendingVerifications", null);
__decorate([
    (0, common_1.Get)('details/:reference'),
    (0, swagger_1.ApiOperation)({ summary: 'Get verification details', description: 'Get verification details for a specific payment reference' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Verification details' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('reference')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PaymentVerificationController.prototype, "getVerificationDetails", null);
exports.PaymentVerificationController = PaymentVerificationController = __decorate([
    (0, swagger_1.ApiTags)('Payment Verification'),
    (0, common_1.Controller)('payments/verification'),
    __metadata("design:paramtypes", [payment_verification_service_1.PaymentVerificationService])
], PaymentVerificationController);
//# sourceMappingURL=payment-verification.controller.js.map