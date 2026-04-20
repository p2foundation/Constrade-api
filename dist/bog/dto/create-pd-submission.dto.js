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
exports.CreatePdSubmissionDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class BidSubmissionItem {
    bidId;
    investorId;
    bidType;
    amount;
    yield;
    csdAccountNumber;
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Original bid ID', example: 'BID-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidSubmissionItem.prototype, "bidId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Investor identifier (Ghana Card or TIN)', example: 'GHA-123456789-0' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidSubmissionItem.prototype, "investorId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Bid type', example: 'COMPETITIVE', enum: ['COMPETITIVE', 'NON_COMPETITIVE'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidSubmissionItem.prototype, "bidType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Bid amount in GHS', example: 50000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BidSubmissionItem.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Yield percentage (for competitive bids)', example: 28.50 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BidSubmissionItem.prototype, "yield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'CSD account number', example: 'CSD-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidSubmissionItem.prototype, "csdAccountNumber", void 0);
class CreatePdSubmissionDto {
    auctionId;
    pdCode;
    omnibusReference;
    submissionType;
    bids;
    signedBy;
}
exports.CreatePdSubmissionDto = CreatePdSubmissionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Auction ID', example: '123e4567-e89b-12d3-a456-426614174000' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePdSubmissionDto.prototype, "auctionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Primary Dealer code', example: 'PD-GCB-001' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePdSubmissionDto.prototype, "pdCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Unique omnibus submission reference', example: 'OMN-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePdSubmissionDto.prototype, "omnibusReference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Submission type', example: 'MIXED', enum: ['COMPETITIVE', 'NON_COMPETITIVE', 'MIXED'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePdSubmissionDto.prototype, "submissionType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'List of bids in this omnibus submission', type: [BidSubmissionItem] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => BidSubmissionItem),
    __metadata("design:type", Array)
], CreatePdSubmissionDto.prototype, "bids", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Digital certificate ID for non-repudiation', example: 'CERT-PD-GCB-2025' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePdSubmissionDto.prototype, "signedBy", void 0);
//# sourceMappingURL=create-pd-submission.dto.js.map