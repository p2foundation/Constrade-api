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
exports.CreateAuctionDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class CreateAuctionDto {
    auctionCode;
    securityId;
    announcementDate;
    biddingOpenDate;
    biddingCloseDate;
    targetAmount;
    auctionDate;
    settlementDate;
    minBidAmount;
    maxBidAmount;
    notes;
}
exports.CreateAuctionDto = CreateAuctionDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Unique auction code', example: 'AUC-2025-TB091-001' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuctionDto.prototype, "auctionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Security ID being auctioned', example: '123e4567-e89b-12d3-a456-426614174000' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuctionDto.prototype, "securityId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Auction announcement date', example: '2025-11-20T09:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateAuctionDto.prototype, "announcementDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bidding open date and time', example: '2025-11-25T09:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateAuctionDto.prototype, "biddingOpenDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bidding close date and time', example: '2025-11-26T14:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateAuctionDto.prototype, "biddingCloseDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Target amount to raise in GHS', example: 500000000, minimum: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateAuctionDto.prototype, "targetAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Auction date', example: '2025-11-26T00:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateAuctionDto.prototype, "auctionDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Settlement date (T+1 or T+2)', example: '2025-11-28T00:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateAuctionDto.prototype, "settlementDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Minimum bid amount in GHS', example: 100, minimum: 100 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(100),
    __metadata("design:type", Number)
], CreateAuctionDto.prototype, "minBidAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Maximum bid amount in GHS', example: 5000000, maximum: 5000000 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Max)(5000000),
    __metadata("design:type", Number)
], CreateAuctionDto.prototype, "maxBidAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Additional notes about the auction', example: '91-Day Treasury Bill auction for Q4 2025' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuctionDto.prototype, "notes", void 0);
//# sourceMappingURL=create-auction.dto.js.map