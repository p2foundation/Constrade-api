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
exports.GetSecuritiesQueryDto = exports.MarketSummaryDto = exports.SecurityListResponseDto = exports.SecurityDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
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
    sector;
    prospectusUrl;
    isActive;
    isTradable;
    currentPrice;
    currentYield;
    dayChange;
    dayChangePercent;
    volume;
    lastTradeTime;
    createdAt;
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
        description: 'Sector',
        example: 'Government',
    }),
    __metadata("design:type", String)
], SecurityDto.prototype, "sector", void 0);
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
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Is security available for trading',
        example: true,
    }),
    __metadata("design:type", Boolean)
], SecurityDto.prototype, "isTradable", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current market price in GHS',
        example: 9950.50,
    }),
    __metadata("design:type", Number)
], SecurityDto.prototype, "currentPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current yield percentage',
        example: 28.75,
    }),
    __metadata("design:type", Number)
], SecurityDto.prototype, "currentYield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Day change in GHS',
        example: 25.50,
    }),
    __metadata("design:type", Number)
], SecurityDto.prototype, "dayChange", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Day change percentage',
        example: 0.26,
    }),
    __metadata("design:type", Number)
], SecurityDto.prototype, "dayChangePercent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Volume traded in GHS',
        example: 2500000,
    }),
    __metadata("design:type", Number)
], SecurityDto.prototype, "volume", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Last trade time',
        example: '2025-11-26T15:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], SecurityDto.prototype, "lastTradeTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security creation date',
        example: '2025-11-26T10:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], SecurityDto.prototype, "createdAt", void 0);
class SecurityListResponseDto {
    securities;
    total;
    page;
    limit;
    totalPages;
}
exports.SecurityListResponseDto = SecurityListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'List of securities',
        type: [SecurityDto],
    }),
    __metadata("design:type", Array)
], SecurityListResponseDto.prototype, "securities", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of securities',
        example: 15,
    }),
    __metadata("design:type", Number)
], SecurityListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current page number',
        example: 1,
    }),
    __metadata("design:type", Number)
], SecurityListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of items per page',
        example: 20,
    }),
    __metadata("design:type", Number)
], SecurityListResponseDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of pages',
        example: 1,
    }),
    __metadata("design:type", Number)
], SecurityListResponseDto.prototype, "totalPages", void 0);
class MarketSummaryDto {
    marketStatus;
    session;
    marketOpen;
    marketClose;
    totalVolume;
    activeSecurities;
    averageYield;
    topPerformers;
    lastUpdate;
}
exports.MarketSummaryDto = MarketSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market status',
        example: 'OPEN',
        enum: ['OPEN', 'CLOSED', 'PRE_MARKET', 'AFTER_HOURS'],
    }),
    __metadata("design:type", String)
], MarketSummaryDto.prototype, "marketStatus", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market session',
        example: 'REGULAR',
        enum: ['PRE_MARKET', 'REGULAR', 'AFTER_HOURS'],
    }),
    __metadata("design:type", String)
], MarketSummaryDto.prototype, "session", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market open time',
        example: '2025-11-26T09:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], MarketSummaryDto.prototype, "marketOpen", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market close time',
        example: '2025-11-26T15:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], MarketSummaryDto.prototype, "marketClose", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total market volume in GHS',
        example: 50000000,
    }),
    __metadata("design:type", Number)
], MarketSummaryDto.prototype, "totalVolume", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of active securities',
        example: 12,
    }),
    __metadata("design:type", Number)
], MarketSummaryDto.prototype, "activeSecurities", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Average yield across all securities',
        example: 28.5,
    }),
    __metadata("design:type", Number)
], MarketSummaryDto.prototype, "averageYield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Top performing securities',
        type: 'array',
        items: {
            type: 'object',
            properties: {
                id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
                name: { type: 'string', example: '182-Day Treasury Bill' },
                changePercent: { type: 'number', example: 1.25 },
            },
        },
    }),
    __metadata("design:type", Array)
], MarketSummaryDto.prototype, "topPerformers", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Last update time',
        example: '2025-11-26T15:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], MarketSummaryDto.prototype, "lastUpdate", void 0);
class GetSecuritiesQueryDto {
    type;
    isActive;
    isTradable;
    minMaturityDays;
    maxMaturityDays;
    sortBy = 'name';
    sortOrder = 'asc';
    page = 1;
    limit = 20;
}
exports.GetSecuritiesQueryDto = GetSecuritiesQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by security type',
        example: 'TREASURY_BILL',
        enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetSecuritiesQueryDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by active status',
        example: true,
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], GetSecuritiesQueryDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by tradable status',
        example: true,
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], GetSecuritiesQueryDto.prototype, "isTradable", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Minimum maturity period in days',
        example: 30,
        minimum: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], GetSecuritiesQueryDto.prototype, "minMaturityDays", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Maximum maturity period in days',
        example: 3650,
        minimum: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], GetSecuritiesQueryDto.prototype, "maxMaturityDays", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort by field',
        example: 'name',
        enum: ['name', 'code', 'type', 'maturityDate', 'currentYield', 'volume'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetSecuritiesQueryDto.prototype, "sortBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort order',
        example: 'asc',
        enum: ['asc', 'desc'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetSecuritiesQueryDto.prototype, "sortOrder", void 0);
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
], GetSecuritiesQueryDto.prototype, "page", void 0);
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
], GetSecuritiesQueryDto.prototype, "limit", void 0);
//# sourceMappingURL=securities.dto.js.map