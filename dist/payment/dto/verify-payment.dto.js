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
exports.PaymentVerificationQueryDto = exports.UploadPaymentEvidenceDto = exports.RejectPaymentDto = exports.VerifyPaymentDto = exports.PaymentVerificationStatus = exports.PaymentVerificationMethod = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
var PaymentVerificationMethod;
(function (PaymentVerificationMethod) {
    PaymentVerificationMethod["MANUAL"] = "MANUAL";
    PaymentVerificationMethod["AUTOMATIC"] = "AUTOMATIC";
    PaymentVerificationMethod["RECONCILIATION"] = "RECONCILIATION";
})(PaymentVerificationMethod || (exports.PaymentVerificationMethod = PaymentVerificationMethod = {}));
var PaymentVerificationStatus;
(function (PaymentVerificationStatus) {
    PaymentVerificationStatus["PENDING"] = "PENDING";
    PaymentVerificationStatus["VERIFIED"] = "VERIFIED";
    PaymentVerificationStatus["REJECTED"] = "REJECTED";
    PaymentVerificationStatus["DISPUTED"] = "DISPUTED";
})(PaymentVerificationStatus || (exports.PaymentVerificationStatus = PaymentVerificationStatus = {}));
class VerifyPaymentDto {
    reference;
    method;
    verifiedBy;
    notes;
    verificationData;
    requiresChecker;
}
exports.VerifyPaymentDto = VerifyPaymentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payment reference number', example: 'PAY-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VerifyPaymentDto.prototype, "reference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Verification method', example: 'MANUAL', enum: PaymentVerificationMethod }),
    (0, class_validator_1.IsEnum)(PaymentVerificationMethod),
    __metadata("design:type", String)
], VerifyPaymentDto.prototype, "method", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Admin user ID who verified', example: '123e4567-e89b-12d3-a456-426614174000' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VerifyPaymentDto.prototype, "verifiedBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Verification notes', example: 'Bank statement confirmed deposit on 2025-11-26' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VerifyPaymentDto.prototype, "notes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Additional verification data from bank or gateway',
        example: { bankReference: 'BNK-REF-001', transactionId: 'TXN-001', amount: 50000, paymentDate: '2025-11-26' },
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], VerifyPaymentDto.prototype, "verificationData", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Whether this requires a second approver (maker-checker)', example: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], VerifyPaymentDto.prototype, "requiresChecker", void 0);
class RejectPaymentDto {
    reference;
    reason;
    rejectedBy;
}
exports.RejectPaymentDto = RejectPaymentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payment reference number', example: 'PAY-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RejectPaymentDto.prototype, "reference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Reason for rejection', example: 'Amount does not match bank statement' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RejectPaymentDto.prototype, "reason", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Admin user ID who rejected', example: '123e4567-e89b-12d3-a456-426614174000' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RejectPaymentDto.prototype, "rejectedBy", void 0);
class UploadPaymentEvidenceDto {
    reference;
    evidenceType;
    description;
    fileUrl;
}
exports.UploadPaymentEvidenceDto = UploadPaymentEvidenceDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payment reference number', example: 'PAY-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UploadPaymentEvidenceDto.prototype, "reference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Type of evidence', example: 'RECEIPT', enum: ['RECEIPT', 'SCREENSHOT', 'BANK_STATEMENT', 'OTHER'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UploadPaymentEvidenceDto.prototype, "evidenceType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Description of the evidence', example: 'Mobile money receipt for GHS 50,000 deposit' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UploadPaymentEvidenceDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'URL to uploaded evidence file', example: 'https://storage.example.com/evidence/receipt-abc123.pdf' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UploadPaymentEvidenceDto.prototype, "fileUrl", void 0);
class PaymentVerificationQueryDto {
    status;
    method;
    page;
    limit;
}
exports.PaymentVerificationQueryDto = PaymentVerificationQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by verification status', example: 'PENDING', enum: PaymentVerificationStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentVerificationStatus),
    __metadata("design:type", String)
], PaymentVerificationQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by verification method', example: 'MANUAL', enum: PaymentVerificationMethod }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(PaymentVerificationMethod),
    __metadata("design:type", String)
], PaymentVerificationQueryDto.prototype, "method", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Page number', example: 1 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PaymentVerificationQueryDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Items per page', example: 20 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PaymentVerificationQueryDto.prototype, "limit", void 0);
//# sourceMappingURL=verify-payment.dto.js.map