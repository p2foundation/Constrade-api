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
exports.GetBidsQueryDto = exports.GetAuctionsQueryDto = exports.CreateBidResponseDto = exports.BidListResponseDto = exports.AuctionListResponseDto = exports.BidDto = exports.AuctionDto = exports.SecurityDto = exports.CreateBidDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateBidDto {
    auctionId;
    type;
    amount;
    yield;
}
exports.CreateBidDto = CreateBidDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Auction ID to bid on',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateBidDto.prototype, "auctionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid type',
        example: 'COMPETITIVE',
        enum: ['COMPETITIVE', 'NON_COMPETITIVE'],
    }),
    (0, class_validator_1.IsEnum)(['COMPETITIVE', 'NON_COMPETITIVE']),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateBidDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid amount in Ghana Cedis (GHS)',
        example: 5000,
        minimum: 1000,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Min)(1000),
    __metadata("design:type", Number)
], CreateBidDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Desired yield percentage (for competitive bids only)',
        example: 28.5,
        minimum: 0,
        maximum: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateBidDto.prototype, "yield", void 0);
class SecurityDto {
    id;
    name;
    code;
    type;
    issueDate;
    maturityDate;
    couponRate;
    faceValue;
    minDenomination;
    prospectusUrl;
    isActive;
}
exports.SecurityDto = SecurityDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], SecurityDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security name',
        example: '91-Day Treasury Bill',
    }),
    __metadata("design:type", String)
], SecurityDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security code',
        example: 'TB091',
    }),
    __metadata("design:type", String)
], SecurityDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security type',
        example: 'TREASURY_BILL',
        enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
    }),
    __metadata("design:type", String)
], SecurityDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Issue date',
        example: '2025-11-26T00:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], SecurityDto.prototype, "issueDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Maturity date',
        example: '2026-02-26T00:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], SecurityDto.prototype, "maturityDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Coupon rate (for bonds)',
        example: 18.5,
    }),
    __metadata("design:type", Number)
], SecurityDto.prototype, "couponRate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Face value in GHS',
        example: 1000,
    }),
    __metadata("design:type", Number)
], SecurityDto.prototype, "faceValue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Minimum denomination in GHS',
        example: 1000,
    }),
    __metadata("design:type", Number)
], SecurityDto.prototype, "minDenomination", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Prospectus URL',
        example: 'https://example.com/prospectus.pdf',
    }),
    __metadata("design:type", String)
], SecurityDto.prototype, "prospectusUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Is security active',
        example: true,
    }),
    __metadata("design:type", Boolean)
], SecurityDto.prototype, "isActive", void 0);
class AuctionDto {
    id;
    auctionCode;
    security;
    auctionDate;
    announcementDate;
    biddingOpenDate;
    biddingCloseDate;
    settlementDate;
    status;
    totalBids;
    totalAmount;
    targetAmount;
    minBidAmount;
    maxBidAmount;
    cutoffYield;
}
exports.AuctionDto = AuctionDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Auction ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], AuctionDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Auction code (internal reference)',
        example: 'TBILL-20260105-AB12',
    }),
    __metadata("design:type", String)
], AuctionDto.prototype, "auctionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security information',
        type: SecurityDto,
    }),
    __metadata("design:type", SecurityDto)
], AuctionDto.prototype, "security", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Auction date',
        example: '2025-11-26T00:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], AuctionDto.prototype, "auctionDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Announcement date',
        example: '2025-11-20T00:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], AuctionDto.prototype, "announcementDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Bidding open date',
        example: '2025-11-25T09:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], AuctionDto.prototype, "biddingOpenDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Bidding close date',
        example: '2025-11-26T14:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], AuctionDto.prototype, "biddingCloseDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Settlement date',
        example: '2025-11-28T00:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], AuctionDto.prototype, "settlementDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Auction status',
        example: 'OPEN',
        enum: ['UPCOMING', 'OPEN', 'CLOSED', 'SETTLED'],
    }),
    __metadata("design:type", String)
], AuctionDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of bids',
        example: 150,
    }),
    __metadata("design:type", Number)
], AuctionDto.prototype, "totalBids", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total bid amount in GHS',
        example: 2500000,
    }),
    __metadata("design:type", Number)
], AuctionDto.prototype, "totalAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Target amount in GHS',
        example: 10000000,
    }),
    __metadata("design:type", Number)
], AuctionDto.prototype, "targetAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Minimum bid amount in GHS',
        example: 1000,
    }),
    __metadata("design:type", Number)
], AuctionDto.prototype, "minBidAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Maximum bid amount in GHS',
        example: 10000000,
    }),
    __metadata("design:type", Number)
], AuctionDto.prototype, "maxBidAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Cutoff yield percentage',
        example: 28.75,
    }),
    __metadata("design:type", Number)
], AuctionDto.prototype, "cutoffYield", void 0);
class BidDto {
    id;
    userId;
    auctionId;
    type;
    amount;
    yield;
    status;
    allocatedAmount;
    allocatedYield;
    isWinning;
    createdAt;
    updatedAt;
}
exports.BidDto = BidDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], BidDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'User ID who placed the bid',
        example: '123e4567-e89b-12d3-a456-426614174001',
    }),
    __metadata("design:type", String)
], BidDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Auction ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], BidDto.prototype, "auctionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid type',
        example: 'COMPETITIVE',
        enum: ['COMPETITIVE', 'NON_COMPETITIVE'],
    }),
    __metadata("design:type", String)
], BidDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid amount in GHS',
        example: 5000,
    }),
    __metadata("design:type", Number)
], BidDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Bid yield percentage',
        example: 28.5,
    }),
    __metadata("design:type", Number)
], BidDto.prototype, "yield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid status',
        example: 'ALLOCATED',
        enum: ['PENDING', 'ALLOCATED', 'REJECTED'],
    }),
    __metadata("design:type", String)
], BidDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Allocated amount in GHS',
        example: 5000,
    }),
    __metadata("design:type", Number)
], BidDto.prototype, "allocatedAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Allocated yield percentage',
        example: 28.75,
    }),
    __metadata("design:type", Number)
], BidDto.prototype, "allocatedYield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Is winning bid',
        example: true,
    }),
    __metadata("design:type", Boolean)
], BidDto.prototype, "isWinning", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid creation date',
        example: '2025-11-26T10:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], BidDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Last update date',
        example: '2025-11-26T15:45:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], BidDto.prototype, "updatedAt", void 0);
class AuctionListResponseDto {
    auctions;
    total;
    page;
    limit;
    totalPages;
}
exports.AuctionListResponseDto = AuctionListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'List of auctions',
        type: [AuctionDto],
    }),
    __metadata("design:type", Array)
], AuctionListResponseDto.prototype, "auctions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of auctions',
        example: 25,
    }),
    __metadata("design:type", Number)
], AuctionListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current page number',
        example: 1,
    }),
    __metadata("design:type", Number)
], AuctionListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of items per page',
        example: 10,
    }),
    __metadata("design:type", Number)
], AuctionListResponseDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of pages',
        example: 3,
    }),
    __metadata("design:type", Number)
], AuctionListResponseDto.prototype, "totalPages", void 0);
class BidListResponseDto {
    bids;
    total;
    page;
    limit;
    totalPages;
}
exports.BidListResponseDto = BidListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'List of bids',
        type: [BidDto],
    }),
    __metadata("design:type", Array)
], BidListResponseDto.prototype, "bids", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of bids',
        example: 150,
    }),
    __metadata("design:type", Number)
], BidListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current page number',
        example: 1,
    }),
    __metadata("design:type", Number)
], BidListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of items per page',
        example: 20,
    }),
    __metadata("design:type", Number)
], BidListResponseDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of pages',
        example: 8,
    }),
    __metadata("design:type", Number)
], BidListResponseDto.prototype, "totalPages", void 0);
class CreateBidResponseDto {
    message;
    bid;
    reference;
}
exports.CreateBidResponseDto = CreateBidResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid creation success message',
        example: 'Bid submitted successfully',
    }),
    __metadata("design:type", String)
], CreateBidResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Created bid information',
        type: BidDto,
    }),
    __metadata("design:type", BidDto)
], CreateBidResponseDto.prototype, "bid", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid reference number',
        example: 'BID-2025-0001234',
    }),
    __metadata("design:type", String)
], CreateBidResponseDto.prototype, "reference", void 0);
class GetAuctionsQueryDto {
    securityType;
    status;
    page = 1;
    limit = 10;
}
exports.GetAuctionsQueryDto = GetAuctionsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by security type',
        example: 'TREASURY_BILL',
        enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetAuctionsQueryDto.prototype, "securityType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by auction status',
        example: 'OPEN',
        enum: ['UPCOMING', 'OPEN', 'CLOSED', 'SETTLED'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetAuctionsQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Page number (default: 1)',
        example: 1,
        minimum: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], GetAuctionsQueryDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Number of items per page (default: 10)',
        example: 10,
        minimum: 1,
        maximum: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], GetAuctionsQueryDto.prototype, "limit", void 0);
class GetBidsQueryDto {
    auctionId;
    status;
    type;
    page = 1;
    limit = 20;
}
exports.GetBidsQueryDto = GetBidsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by auction ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetBidsQueryDto.prototype, "auctionId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by bid status',
        example: 'ALLOCATED',
        enum: ['PENDING', 'ALLOCATED', 'REJECTED'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetBidsQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by bid type',
        example: 'COMPETITIVE',
        enum: ['COMPETITIVE', 'NON_COMPETITIVE'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetBidsQueryDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Page number (default: 1)',
        example: 1,
        minimum: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], GetBidsQueryDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Number of items per page (default: 20)',
        example: 20,
        minimum: 1,
        maximum: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], GetBidsQueryDto.prototype, "limit", void 0);
//# sourceMappingURL=auction.dto.js.map