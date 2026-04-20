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
exports.CancelOrderDto = exports.GetTradesQueryDto = exports.GetOrdersQueryDto = exports.MarketDataResponseDto = exports.TradeListResponseDto = exports.OrderListResponseDto = exports.CreateOrderResponseDto = exports.TradeDto = exports.OrderDto = exports.SecurityMarketDataDto = exports.CreateOrderDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateOrderDto {
    securityId;
    type;
    amount;
    priceType;
    limitPrice;
    validity = 'DAY';
    notes;
}
exports.CreateOrderDto = CreateOrderDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security ID to trade',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateOrderDto.prototype, "securityId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order type',
        example: 'BUY',
        enum: ['BUY', 'SELL'],
    }),
    (0, class_validator_1.IsEnum)(['BUY', 'SELL']),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateOrderDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order amount in Ghana Cedis (GHS)',
        example: 10000,
        minimum: 1000,
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Min)(1000),
    __metadata("design:type", Number)
], CreateOrderDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Price type',
        example: 'LIMIT',
        enum: ['MARKET', 'LIMIT'],
    }),
    (0, class_validator_1.IsEnum)(['MARKET', 'LIMIT']),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateOrderDto.prototype, "priceType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Limit price in GHS (required for LIMIT orders)',
        example: 9950,
        minimum: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateOrderDto.prototype, "limitPrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Order validity period',
        example: 'DAY',
        enum: ['DAY', 'GTC', 'IOC', 'FOK'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['DAY', 'GTC', 'IOC', 'FOK']),
    __metadata("design:type", String)
], CreateOrderDto.prototype, "validity", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Order notes for internal reference',
        example: 'Secondary market purchase for portfolio diversification',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateOrderDto.prototype, "notes", void 0);
class SecurityMarketDataDto {
    id;
    name;
    code;
    type;
    currentPrice;
    bidPrice;
    askPrice;
    dayChange;
    dayChangePercent;
    volume;
    yield;
    lastTradeTime;
    marketStatus;
}
exports.SecurityMarketDataDto = SecurityMarketDataDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], SecurityMarketDataDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security name',
        example: '91-Day Treasury Bill',
    }),
    __metadata("design:type", String)
], SecurityMarketDataDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security code',
        example: 'TB091',
    }),
    __metadata("design:type", String)
], SecurityMarketDataDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security type',
        example: 'TREASURY_BILL',
        enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
    }),
    __metadata("design:type", String)
], SecurityMarketDataDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current market price in GHS',
        example: 9950.50,
    }),
    __metadata("design:type", Number)
], SecurityMarketDataDto.prototype, "currentPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Bid price in GHS',
        example: 9945.00,
    }),
    __metadata("design:type", Number)
], SecurityMarketDataDto.prototype, "bidPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Ask price in GHS',
        example: 9955.00,
    }),
    __metadata("design:type", Number)
], SecurityMarketDataDto.prototype, "askPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Day change in GHS',
        example: 25.50,
    }),
    __metadata("design:type", Number)
], SecurityMarketDataDto.prototype, "dayChange", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Day change percentage',
        example: 0.26,
    }),
    __metadata("design:type", Number)
], SecurityMarketDataDto.prototype, "dayChangePercent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Volume traded in GHS',
        example: 2500000,
    }),
    __metadata("design:type", Number)
], SecurityMarketDataDto.prototype, "volume", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Yield to maturity percentage',
        example: 28.75,
    }),
    __metadata("design:type", Number)
], SecurityMarketDataDto.prototype, "yield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Last trade time',
        example: '2025-11-26T15:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], SecurityMarketDataDto.prototype, "lastTradeTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market status',
        example: 'OPEN',
        enum: ['OPEN', 'CLOSED', 'PRE_MARKET', 'AFTER_HOURS'],
    }),
    __metadata("design:type", String)
], SecurityMarketDataDto.prototype, "marketStatus", void 0);
class OrderDto {
    id;
    userId;
    security;
    type;
    amount;
    priceType;
    limitPrice;
    status;
    filledAmount;
    remainingAmount;
    averageFillPrice;
    validity;
    createdAt;
    executedAt;
    cancelledAt;
    reference;
}
exports.OrderDto = OrderDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], OrderDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'User ID who placed the order',
        example: '123e4567-e89b-12d3-a456-426614174001',
    }),
    __metadata("design:type", String)
], OrderDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security information',
        type: 'object',
        additionalProperties: true,
    }),
    __metadata("design:type", Object)
], OrderDto.prototype, "security", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order type',
        example: 'BUY',
        enum: ['BUY', 'SELL'],
    }),
    __metadata("design:type", String)
], OrderDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order amount in GHS',
        example: 10000,
    }),
    __metadata("design:type", Number)
], OrderDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Price type',
        example: 'LIMIT',
        enum: ['MARKET', 'LIMIT'],
    }),
    __metadata("design:type", String)
], OrderDto.prototype, "priceType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Limit price in GHS',
        example: 9950,
    }),
    __metadata("design:type", Number)
], OrderDto.prototype, "limitPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order status',
        example: 'PENDING',
        enum: ['PENDING', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED', 'REJECTED'],
    }),
    __metadata("design:type", String)
], OrderDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Filled amount in GHS',
        example: 7500,
    }),
    __metadata("design:type", Number)
], OrderDto.prototype, "filledAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Remaining amount in GHS',
        example: 2500,
    }),
    __metadata("design:type", Number)
], OrderDto.prototype, "remainingAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Average fill price in GHS',
        example: 9948.75,
    }),
    __metadata("design:type", Number)
], OrderDto.prototype, "averageFillPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order validity period',
        example: 'DAY',
        enum: ['DAY', 'GTC', 'IOC', 'FOK'],
    }),
    __metadata("design:type", String)
], OrderDto.prototype, "validity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order creation date',
        example: '2025-11-26T10:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], OrderDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Order execution date',
        example: '2025-11-26T11:45:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], OrderDto.prototype, "executedAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Order cancellation date',
        example: '2025-11-26T14:20:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], OrderDto.prototype, "cancelledAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order reference number',
        example: 'ORD-2025-0001234',
    }),
    __metadata("design:type", String)
], OrderDto.prototype, "reference", void 0);
class TradeDto {
    id;
    orderId;
    security;
    type;
    amount;
    price;
    value;
    commission;
    netValue;
    counterparty;
    executedAt;
    reference;
    settlementDate;
}
exports.TradeDto = TradeDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Trade ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], TradeDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order ID that executed this trade',
        example: '123e4567-e89b-12d3-a456-426614174001',
    }),
    __metadata("design:type", String)
], TradeDto.prototype, "orderId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Security information',
        type: 'object',
        additionalProperties: true,
    }),
    __metadata("design:type", Object)
], TradeDto.prototype, "security", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Trade type',
        example: 'BUY',
        enum: ['BUY', 'SELL'],
    }),
    __metadata("design:type", String)
], TradeDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Trade amount in GHS',
        example: 7500,
    }),
    __metadata("design:type", Number)
], TradeDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Trade price in GHS',
        example: 9948.75,
    }),
    __metadata("design:type", Number)
], TradeDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Trade value in GHS',
        example: 7461.56,
    }),
    __metadata("design:type", Number)
], TradeDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Trade commission in GHS',
        example: 7.46,
    }),
    __metadata("design:type", Number)
], TradeDto.prototype, "commission", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Net trade value in GHS',
        example: 7454.10,
    }),
    __metadata("design:type", Number)
], TradeDto.prototype, "netValue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Counterparty information',
        example: 'Ghana Commercial Bank',
    }),
    __metadata("design:type", String)
], TradeDto.prototype, "counterparty", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Trade execution time',
        example: '2025-11-26T11:45:30.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], TradeDto.prototype, "executedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Trade reference number',
        example: 'TRD-2025-0000567',
    }),
    __metadata("design:type", String)
], TradeDto.prototype, "reference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Settlement date',
        example: '2025-11-28T00:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], TradeDto.prototype, "settlementDate", void 0);
class CreateOrderResponseDto {
    message;
    order;
    reference;
    estimatedExecutionTime;
}
exports.CreateOrderResponseDto = CreateOrderResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order creation success message',
        example: 'Order placed successfully',
    }),
    __metadata("design:type", String)
], CreateOrderResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Created order information',
        type: OrderDto,
    }),
    __metadata("design:type", OrderDto)
], CreateOrderResponseDto.prototype, "order", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Order reference number',
        example: 'ORD-2025-0001234',
    }),
    __metadata("design:type", String)
], CreateOrderResponseDto.prototype, "reference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Estimated execution time',
        example: '2025-11-26T11:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], CreateOrderResponseDto.prototype, "estimatedExecutionTime", void 0);
class OrderListResponseDto {
    orders;
    total;
    page;
    limit;
    totalPages;
}
exports.OrderListResponseDto = OrderListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'List of orders',
        type: [OrderDto],
    }),
    __metadata("design:type", Array)
], OrderListResponseDto.prototype, "orders", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of orders',
        example: 25,
    }),
    __metadata("design:type", Number)
], OrderListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current page number',
        example: 1,
    }),
    __metadata("design:type", Number)
], OrderListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of items per page',
        example: 20,
    }),
    __metadata("design:type", Number)
], OrderListResponseDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of pages',
        example: 2,
    }),
    __metadata("design:type", Number)
], OrderListResponseDto.prototype, "totalPages", void 0);
class TradeListResponseDto {
    trades;
    total;
    page;
    limit;
    totalPages;
}
exports.TradeListResponseDto = TradeListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'List of trades',
        type: [TradeDto],
    }),
    __metadata("design:type", Array)
], TradeListResponseDto.prototype, "trades", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of trades',
        example: 150,
    }),
    __metadata("design:type", Number)
], TradeListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current page number',
        example: 1,
    }),
    __metadata("design:type", Number)
], TradeListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of items per page',
        example: 20,
    }),
    __metadata("design:type", Number)
], TradeListResponseDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of pages',
        example: 8,
    }),
    __metadata("design:type", Number)
], TradeListResponseDto.prototype, "totalPages", void 0);
class MarketDataResponseDto {
    securities;
    marketStatus;
    session;
    marketOpen;
    marketClose;
    lastUpdate;
}
exports.MarketDataResponseDto = MarketDataResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Available securities with market data',
        type: [SecurityMarketDataDto],
    }),
    __metadata("design:type", Array)
], MarketDataResponseDto.prototype, "securities", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market status',
        example: 'OPEN',
        enum: ['OPEN', 'CLOSED', 'PRE_MARKET', 'AFTER_HOURS'],
    }),
    __metadata("design:type", String)
], MarketDataResponseDto.prototype, "marketStatus", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market session',
        example: 'REGULAR',
        enum: ['PRE_MARKET', 'REGULAR', 'AFTER_HOURS'],
    }),
    __metadata("design:type", String)
], MarketDataResponseDto.prototype, "session", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market open time',
        example: '2025-11-26T09:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], MarketDataResponseDto.prototype, "marketOpen", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Market close time',
        example: '2025-11-26T15:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], MarketDataResponseDto.prototype, "marketClose", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Last update time',
        example: '2025-11-26T15:30:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", Date)
], MarketDataResponseDto.prototype, "lastUpdate", void 0);
class GetOrdersQueryDto {
    securityId;
    type;
    status;
    startDate;
    endDate;
    sortBy = 'createdAt';
    sortOrder = 'desc';
    page = 1;
    limit = 20;
}
exports.GetOrdersQueryDto = GetOrdersQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by security ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetOrdersQueryDto.prototype, "securityId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by order type',
        example: 'BUY',
        enum: ['BUY', 'SELL'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetOrdersQueryDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by order status',
        example: 'FILLED',
        enum: ['PENDING', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED', 'REJECTED'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetOrdersQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by start date',
        example: '2025-11-01T00:00:00.000Z',
        format: 'date-time',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], GetOrdersQueryDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by end date',
        example: '2025-11-30T23:59:59.999Z',
        format: 'date-time',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], GetOrdersQueryDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort by field',
        example: 'createdAt',
        enum: ['createdAt', 'executedAt', 'amount', 'status'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetOrdersQueryDto.prototype, "sortBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort order',
        example: 'desc',
        enum: ['asc', 'desc'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetOrdersQueryDto.prototype, "sortOrder", void 0);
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
], GetOrdersQueryDto.prototype, "page", void 0);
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
], GetOrdersQueryDto.prototype, "limit", void 0);
class GetTradesQueryDto {
    securityId;
    type;
    startDate;
    endDate;
    sortBy = 'executedAt';
    sortOrder = 'desc';
    page = 1;
    limit = 20;
}
exports.GetTradesQueryDto = GetTradesQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by security ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetTradesQueryDto.prototype, "securityId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by trade type',
        example: 'BUY',
        enum: ['BUY', 'SELL'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetTradesQueryDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by start date',
        example: '2025-11-01T00:00:00.000Z',
        format: 'date-time',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], GetTradesQueryDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by end date',
        example: '2025-11-30T23:59:59.999Z',
        format: 'date-time',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], GetTradesQueryDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort by field',
        example: 'executedAt',
        enum: ['executedAt', 'amount', 'price', 'value'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetTradesQueryDto.prototype, "sortBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort order',
        example: 'desc',
        enum: ['asc', 'desc'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetTradesQueryDto.prototype, "sortOrder", void 0);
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
], GetTradesQueryDto.prototype, "page", void 0);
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
], GetTradesQueryDto.prototype, "limit", void 0);
class CancelOrderDto {
    reason;
}
exports.CancelOrderDto = CancelOrderDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Cancellation reason',
        example: 'Market conditions changed',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CancelOrderDto.prototype, "reason", void 0);
//# sourceMappingURL=trading.dto.js.map