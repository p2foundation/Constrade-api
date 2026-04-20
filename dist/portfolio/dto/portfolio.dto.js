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
exports.GetPerformanceQueryDto = exports.GetTransactionsQueryDto = exports.GetHoldingsQueryDto = exports.TransactionListResponseDto = exports.PortfolioListResponseDto = exports.PerformanceDto = exports.PortfolioSummaryDto = exports.TransactionDto = exports.HoldingDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class HoldingDto {
    id;
    userId;
    security;
    amount;
    purchaseDate;
    maturityDate;
    couponRate;
    nextCouponDate;
    isMatured;
    isRedeemed;
    marketValue;
    unrealizedPnL;
    yieldToMaturity;
    daysToMaturity;
    createdAt;
}
exports.HoldingDto = HoldingDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Holding ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], HoldingDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'User ID who owns the holding',
        example: '123e4567-e89b-12d3-a456-426614174001',
    }),
    __metadata("design:type", String)
], HoldingDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security information',
        type: 'object',
        additionalProperties: false,
        example: {
            id: '123e4567-e89b-12d3-a456-426614174002',
            name: '91-Day Treasury Bill',
            code: 'TB091',
            type: 'TREASURY_BILL',
            faceValue: 1000,
        },
    }),
    __metadata("design:type", Object)
], HoldingDto.prototype, "security", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Holding amount in Ghana Cedis (GHS)',
        example: 50000,
    }),
    __metadata("design:type", Number)
], HoldingDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Purchase date',
        example: '2025-11-26T10:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], HoldingDto.prototype, "purchaseDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Maturity date',
        example: '2026-02-26T00:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], HoldingDto.prototype, "maturityDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Coupon rate (for bonds)',
        example: 18.5,
    }),
    __metadata("design:type", Number)
], HoldingDto.prototype, "couponRate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Next coupon payment date (for bonds)',
        example: '2025-12-26T00:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], HoldingDto.prototype, "nextCouponDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Is holding matured',
        example: false,
    }),
    __metadata("design:type", Boolean)
], HoldingDto.prototype, "isMatured", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Is holding redeemed',
        example: false,
    }),
    __metadata("design:type", Boolean)
], HoldingDto.prototype, "isRedeemed", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current market value in GHS',
        example: 51250,
    }),
    __metadata("design:type", Number)
], HoldingDto.prototype, "marketValue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Unrealized profit/loss in GHS',
        example: 1250,
    }),
    __metadata("design:type", Number)
], HoldingDto.prototype, "unrealizedPnL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Yield to maturity percentage',
        example: 28.75,
    }),
    __metadata("design:type", Number)
], HoldingDto.prototype, "yieldToMaturity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Days to maturity',
        example: 92,
    }),
    __metadata("design:type", Number)
], HoldingDto.prototype, "daysToMaturity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Holding creation date',
        example: '2025-11-26T10:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], HoldingDto.prototype, "createdAt", void 0);
class TransactionDto {
    id;
    type;
    amount;
    reference;
    status;
    description;
    security;
    processedAt;
    createdAt;
}
exports.TransactionDto = TransactionDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Transaction ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], TransactionDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Transaction type',
        example: 'PURCHASE',
        enum: ['PURCHASE', 'SALE', 'REDEMPTION', 'COUPON_PAYMENT', 'DEPOSIT', 'WITHDRAWAL'],
    }),
    __metadata("design:type", String)
], TransactionDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Transaction amount in GHS',
        example: 50000,
    }),
    __metadata("design:type", Number)
], TransactionDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Transaction reference number',
        example: 'TXN-2025-0001234',
    }),
    __metadata("design:type", String)
], TransactionDto.prototype, "reference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Transaction status',
        example: 'COMPLETED',
        enum: ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'],
    }),
    __metadata("design:type", String)
], TransactionDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Transaction description',
        example: 'Purchase of 91-Day Treasury Bill',
    }),
    __metadata("design:type", String)
], TransactionDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Associated security information',
        type: 'object',
        additionalProperties: false,
    }),
    __metadata("design:type", Object)
], TransactionDto.prototype, "security", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Transaction date',
        example: '2025-11-26T10:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], TransactionDto.prototype, "processedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Transaction creation date',
        example: '2025-11-26T10:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], TransactionDto.prototype, "createdAt", void 0);
class PortfolioSummaryDto {
    totalValue;
    totalInvested;
    totalPnL;
    returnPercentage;
    holdingsCount;
    transactionsCount;
    averageYield;
    duration;
    allocationByType;
    maturityBreakdown;
}
exports.PortfolioSummaryDto = PortfolioSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total portfolio value in GHS',
        example: 250000,
    }),
    __metadata("design:type", Number)
], PortfolioSummaryDto.prototype, "totalValue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total invested amount in GHS',
        example: 245000,
    }),
    __metadata("design:type", Number)
], PortfolioSummaryDto.prototype, "totalInvested", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total profit/loss in GHS',
        example: 5000,
    }),
    __metadata("design:type", Number)
], PortfolioSummaryDto.prototype, "totalPnL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Portfolio return percentage',
        example: 2.04,
    }),
    __metadata("design:type", Number)
], PortfolioSummaryDto.prototype, "returnPercentage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of holdings',
        example: 5,
    }),
    __metadata("design:type", Number)
], PortfolioSummaryDto.prototype, "holdingsCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of transactions',
        example: 12,
    }),
    __metadata("design:type", Number)
], PortfolioSummaryDto.prototype, "transactionsCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Average yield to maturity',
        example: 28.5,
    }),
    __metadata("design:type", Number)
], PortfolioSummaryDto.prototype, "averageYield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Portfolio duration in years',
        example: 0.25,
    }),
    __metadata("design:type", Number)
], PortfolioSummaryDto.prototype, "duration", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Portfolio allocation by security type',
        type: 'object',
        additionalProperties: true,
        example: {
            TREASURY_BILL: 150000,
            TREASURY_BOND: 100000,
            FIXED_RATE_BOND: 0,
            FLOATING_RATE_NOTE: 0,
        },
    }),
    __metadata("design:type", Object)
], PortfolioSummaryDto.prototype, "allocationByType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Maturity breakdown by period',
        type: 'object',
        additionalProperties: true,
        example: {
            '0-3 months': 100000,
            '3-6 months': 75000,
            '6-12 months': 50000,
            '1-3 years': 25000,
            '3+ years': 0,
        },
    }),
    __metadata("design:type", Object)
], PortfolioSummaryDto.prototype, "maturityBreakdown", void 0);
class PerformanceDto {
    period;
    startValue;
    endValue;
    return;
    returnPercentage;
    annualizedReturn;
    volatility;
    sharpeRatio;
    maxDrawdown;
    dailyData;
}
exports.PerformanceDto = PerformanceDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Period',
        example: '1M',
        enum: ['1D', '1W', '1M', '3M', '6M', '1Y', 'ALL'],
    }),
    __metadata("design:type", String)
], PerformanceDto.prototype, "period", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Start value in GHS',
        example: 245000,
    }),
    __metadata("design:type", Number)
], PerformanceDto.prototype, "startValue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'End value in GHS',
        example: 250000,
    }),
    __metadata("design:type", Number)
], PerformanceDto.prototype, "endValue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Return amount in GHS',
        example: 5000,
    }),
    __metadata("design:type", Number)
], PerformanceDto.prototype, "return", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Return percentage',
        example: 2.04,
    }),
    __metadata("design:type", Number)
], PerformanceDto.prototype, "returnPercentage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Annualized return percentage',
        example: 24.48,
    }),
    __metadata("design:type", Number)
], PerformanceDto.prototype, "annualizedReturn", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Volatility percentage',
        example: 8.5,
    }),
    __metadata("design:type", Number)
], PerformanceDto.prototype, "volatility", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Sharpe ratio',
        example: 2.88,
    }),
    __metadata("design:type", Number)
], PerformanceDto.prototype, "sharpeRatio", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Maximum drawdown percentage',
        example: -1.2,
    }),
    __metadata("design:type", Number)
], PerformanceDto.prototype, "maxDrawdown", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Daily performance data points',
        type: 'array',
        items: {
            type: 'object',
            properties: {
                date: { type: 'string', format: 'date', example: '2025-11-26' },
                value: { type: 'number', example: 250000 },
                return: { type: 'number', example: 0.5 },
            },
        },
    }),
    __metadata("design:type", Array)
], PerformanceDto.prototype, "dailyData", void 0);
class PortfolioListResponseDto {
    holdings;
    summary;
    total;
    page;
    limit;
    totalPages;
}
exports.PortfolioListResponseDto = PortfolioListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'List of holdings',
        type: [HoldingDto],
    }),
    __metadata("design:type", Array)
], PortfolioListResponseDto.prototype, "holdings", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Portfolio summary',
        type: PortfolioSummaryDto,
    }),
    __metadata("design:type", PortfolioSummaryDto)
], PortfolioListResponseDto.prototype, "summary", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of holdings',
        example: 5,
    }),
    __metadata("design:type", Number)
], PortfolioListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current page number',
        example: 1,
    }),
    __metadata("design:type", Number)
], PortfolioListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of items per page',
        example: 10,
    }),
    __metadata("design:type", Number)
], PortfolioListResponseDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of pages',
        example: 1,
    }),
    __metadata("design:type", Number)
], PortfolioListResponseDto.prototype, "totalPages", void 0);
class TransactionListResponseDto {
    transactions;
    total;
    page;
    limit;
    totalPages;
}
exports.TransactionListResponseDto = TransactionListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'List of transactions',
        type: [TransactionDto],
    }),
    __metadata("design:type", Array)
], TransactionListResponseDto.prototype, "transactions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of transactions',
        example: 50,
    }),
    __metadata("design:type", Number)
], TransactionListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current page number',
        example: 1,
    }),
    __metadata("design:type", Number)
], TransactionListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of items per page',
        example: 20,
    }),
    __metadata("design:type", Number)
], TransactionListResponseDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of pages',
        example: 3,
    }),
    __metadata("design:type", Number)
], TransactionListResponseDto.prototype, "totalPages", void 0);
class GetHoldingsQueryDto {
    securityType;
    maturityStatus;
    minAmount;
    maxAmount;
    sortBy = 'purchaseDate';
    sortOrder = 'desc';
    page = 1;
    limit = 10;
}
exports.GetHoldingsQueryDto = GetHoldingsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by security type',
        example: 'TREASURY_BILL',
        enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetHoldingsQueryDto.prototype, "securityType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by maturity status',
        example: 'MATURED',
        enum: ['ACTIVE', 'MATURED', 'REDEEMED'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetHoldingsQueryDto.prototype, "maturityStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Minimum amount in GHS',
        example: 1000,
        minimum: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetHoldingsQueryDto.prototype, "minAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Maximum amount in GHS',
        example: 1000000,
        minimum: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetHoldingsQueryDto.prototype, "maxAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort by field',
        example: 'amount',
        enum: ['amount', 'purchaseDate', 'maturityDate', 'yieldToMaturity', 'marketValue'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetHoldingsQueryDto.prototype, "sortBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort order',
        example: 'desc',
        enum: ['asc', 'desc'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetHoldingsQueryDto.prototype, "sortOrder", void 0);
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
], GetHoldingsQueryDto.prototype, "page", void 0);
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
], GetHoldingsQueryDto.prototype, "limit", void 0);
class GetTransactionsQueryDto {
    type;
    status;
    startDate;
    endDate;
    minAmount;
    maxAmount;
    sortBy = 'createdAt';
    sortOrder = 'desc';
    page = 1;
    limit = 20;
}
exports.GetTransactionsQueryDto = GetTransactionsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by transaction type',
        example: 'PURCHASE',
        enum: ['PURCHASE', 'SALE', 'REDEMPTION', 'COUPON_PAYMENT', 'DEPOSIT', 'WITHDRAWAL'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetTransactionsQueryDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by transaction status',
        example: 'COMPLETED',
        enum: ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetTransactionsQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by start date',
        example: '2025-11-01T00:00:00.000Z',
        format: 'date-time',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], GetTransactionsQueryDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by end date',
        example: '2025-11-30T23:59:59.999Z',
        format: 'date-time',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], GetTransactionsQueryDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Minimum amount in GHS',
        example: 1000,
        minimum: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetTransactionsQueryDto.prototype, "minAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Maximum amount in GHS',
        example: 1000000,
        minimum: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetTransactionsQueryDto.prototype, "maxAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort by field',
        example: 'createdAt',
        enum: ['createdAt', 'processedAt', 'amount', 'type'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetTransactionsQueryDto.prototype, "sortBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort order',
        example: 'desc',
        enum: ['asc', 'desc'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetTransactionsQueryDto.prototype, "sortOrder", void 0);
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
], GetTransactionsQueryDto.prototype, "page", void 0);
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
], GetTransactionsQueryDto.prototype, "limit", void 0);
class GetPerformanceQueryDto {
    period = '1M';
    includeDailyData = true;
}
exports.GetPerformanceQueryDto = GetPerformanceQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Performance period',
        example: '1M',
        enum: ['1D', '1W', '1M', '3M', '6M', '1Y', 'ALL'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPerformanceQueryDto.prototype, "period", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Include daily data points',
        example: true,
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], GetPerformanceQueryDto.prototype, "includeDailyData", void 0);
//# sourceMappingURL=portfolio.dto.js.map