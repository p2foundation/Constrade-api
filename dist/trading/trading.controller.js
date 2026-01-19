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
exports.TradingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const trading_service_1 = require("./trading.service");
const position_service_1 = require("./position.service");
const place_order_dto_1 = require("./dto/place-order.dto");
const trading_dto_1 = require("./dto/trading.dto");
const modify_order_dto_1 = require("./dto/modify-order.dto");
const at_guard_1 = require("../common/guards/at.guard");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
const trading_dto_2 = require("./dto/trading.dto");
let TradingController = class TradingController {
    tradingService;
    positionService;
    constructor(tradingService, positionService) {
        this.tradingService = tradingService;
        this.positionService = positionService;
    }
    async placeOrder(userId, dto) {
        return this.tradingService.placeOrder(userId, dto);
    }
    async cancelOrder(userId, orderId, cancelDto) {
        return this.tradingService.cancelOrder(userId, orderId);
    }
    async modifyOrder(userId, orderId, dto) {
        return this.tradingService.modifyOrder(userId, orderId, dto);
    }
    async getOrders(userId, query) {
        return this.tradingService.getOrders(userId, query);
    }
    async getOrderDetails(userId, orderId) {
        return this.tradingService.getOrderDetails(userId, orderId);
    }
    async getTrades(userId, query) {
        return this.tradingService.getTrades(userId, query);
    }
    async getTradeDetails(userId, tradeId) {
        return this.tradingService.getTradeDetails(userId, tradeId);
    }
    async getAllPositions(userId) {
        return this.positionService.getAllPositions(userId);
    }
    async getPosition(userId, securityId) {
        return this.positionService.getPosition(userId, securityId);
    }
    async getPositionSummary(userId) {
        return this.positionService.getPositionSummary(userId);
    }
    async getPortfolioValue(userId) {
        const value = await this.positionService.getPortfolioValue(userId);
        return { portfolioValue: value };
    }
};
exports.TradingController = TradingController;
__decorate([
    (0, common_1.Post)('orders'),
    (0, swagger_1.ApiOperation)({
        summary: 'Place a new order',
        description: 'Submit a new buy or sell order for secondary market trading. Supports market and limit orders with various validity periods.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Order placed successfully',
        type: trading_dto_2.CreateOrderResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Invalid order data or insufficient funds',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Security not found or market closed',
    }),
    (0, swagger_1.ApiBody)({ type: place_order_dto_1.PlaceOrderDto }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, place_order_dto_1.PlaceOrderDto]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "placeOrder", null);
__decorate([
    (0, common_1.Delete)('orders/:orderId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Cancel an order',
        description: 'Cancel a pending order. Only orders that have not been fully executed can be cancelled.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Order cancelled successfully',
        type: trading_dto_2.OrderDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Order cannot be cancelled',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Order belongs to another user',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Order not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'orderId', description: 'Order ID' }),
    (0, swagger_1.ApiBody)({ type: trading_dto_1.CancelOrderDto }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, trading_dto_1.CancelOrderDto]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "cancelOrder", null);
__decorate([
    (0, common_1.Patch)('orders/:orderId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Modify an order',
        description: 'Modify a pending order\'s amount or price. Only orders that have not been executed can be modified.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Order modified successfully',
        type: trading_dto_2.OrderDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Order cannot be modified',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Order belongs to another user',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Order not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'orderId', description: 'Order ID' }),
    (0, swagger_1.ApiBody)({ type: modify_order_dto_1.ModifyOrderDto }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, modify_order_dto_1.ModifyOrderDto]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "modifyOrder", null);
__decorate([
    (0, common_1.Get)('orders'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user orders',
        description: 'Retrieve all orders placed by the authenticated user with optional filtering and pagination.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Orders retrieved successfully',
        type: trading_dto_2.OrderListResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'securityId', required: false, description: 'Filter by security ID' }),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, description: 'Filter by order type' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, description: 'Filter by order status' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, description: 'Filter by start date' }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, description: 'Filter by end date' }),
    (0, swagger_1.ApiQuery)({ name: 'sortBy', required: false, description: 'Sort by field' }),
    (0, swagger_1.ApiQuery)({ name: 'sortOrder', required: false, description: 'Sort order' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, trading_dto_2.GetOrdersQueryDto]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "getOrders", null);
__decorate([
    (0, common_1.Get)('orders/:orderId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get order details',
        description: 'Retrieve detailed information about a specific order.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Order details retrieved successfully',
        type: trading_dto_2.OrderDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Order belongs to another user',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Order not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'orderId', description: 'Order ID' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "getOrderDetails", null);
__decorate([
    (0, common_1.Get)('trades'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user trades',
        description: 'Retrieve all executed trades for the authenticated user with optional filtering and pagination.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Trades retrieved successfully',
        type: trading_dto_2.TradeListResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'securityId', required: false, description: 'Filter by security ID' }),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, description: 'Filter by trade type' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, description: 'Filter by start date' }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, description: 'Filter by end date' }),
    (0, swagger_1.ApiQuery)({ name: 'sortBy', required: false, description: 'Sort by field' }),
    (0, swagger_1.ApiQuery)({ name: 'sortOrder', required: false, description: 'Sort order' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, trading_dto_2.GetTradesQueryDto]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "getTrades", null);
__decorate([
    (0, common_1.Get)('trades/:tradeId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get trade details',
        description: 'Retrieve detailed information about a specific executed trade.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Trade details retrieved successfully',
        type: trading_dto_2.TradeDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Trade belongs to another user',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Trade not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'tradeId', description: 'Trade ID' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Param)('tradeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "getTradeDetails", null);
__decorate([
    (0, common_1.Get)('positions'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get all user positions',
        description: 'Retrieve all current trading positions held by the authenticated user.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Positions retrieved successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "getAllPositions", null);
__decorate([
    (0, common_1.Get)('positions/:securityId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get position details',
        description: 'Retrieve detailed position information for a specific security.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Position details retrieved successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Position not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'securityId', description: 'Security ID' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Param)('securityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "getPosition", null);
__decorate([
    (0, common_1.Get)('positions-summary'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get position summary',
        description: 'Retrieve comprehensive position summary including P&L breakdown, allocation, and risk metrics.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Position summary retrieved successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "getPositionSummary", null);
__decorate([
    (0, common_1.Get)('portfolio/value'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get portfolio value',
        description: 'Retrieve current portfolio valuation including unrealized P&L.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Portfolio value retrieved successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TradingController.prototype, "getPortfolioValue", null);
exports.TradingController = TradingController = __decorate([
    (0, swagger_1.ApiTags)('Trading'),
    (0, common_1.Controller)('trading'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    __metadata("design:paramtypes", [trading_service_1.TradingService,
        position_service_1.PositionService])
], TradingController);
//# sourceMappingURL=trading.controller.js.map