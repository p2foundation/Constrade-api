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
exports.MarketDataController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const market_data_service_1 = require("./market-data.service");
let MarketDataController = class MarketDataController {
    marketDataService;
    constructor(marketDataService) {
        this.marketDataService = marketDataService;
    }
    async getCurrentPrice(securityId) {
        const price = await this.marketDataService.getCurrentPrice(securityId);
        return { securityId, price, timestamp: new Date() };
    }
    async getMarketData(securityId, date) {
        const targetDate = date ? new Date(date) : undefined;
        return this.marketDataService.getMarketData(securityId, targetDate);
    }
    async getHistoricalData(securityId, from, to) {
        const fromDate = new Date(from);
        const toDate = new Date(to);
        return this.marketDataService.getHistoricalData(securityId, fromDate, toDate);
    }
    async getOrderBook(securityId) {
        return this.marketDataService.getOrderBook(securityId);
    }
    async getRecentTrades(securityId, limit) {
        const limitNum = limit ? parseInt(limit, 10) : 20;
        return this.marketDataService.getRecentTrades(securityId, limitNum);
    }
    async getPriceHistory(securityId, days) {
        const daysNum = days ? parseInt(days, 10) : 30;
        return this.marketDataService.getPriceHistory(securityId, daysNum);
    }
    async getYieldCurve() {
        return this.marketDataService.getYieldCurve();
    }
    async getMarketStatistics(date) {
        const targetDate = date ? new Date(date) : undefined;
        return this.marketDataService.getMarketStatistics(targetDate);
    }
    async calculateVWAP(securityId, date) {
        const targetDate = date ? new Date(date) : undefined;
        const vwap = await this.marketDataService.calculateVWAP(securityId, targetDate);
        return { securityId, vwap, date: targetDate || new Date() };
    }
    async calculateYTM(securityId) {
        const ytm = await this.marketDataService.calculateYTM(securityId);
        return { securityId, ytm };
    }
};
exports.MarketDataController = MarketDataController;
__decorate([
    (0, common_1.Get)(':securityId/price'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current price', description: 'Get the current price for a security' }),
    __param(0, (0, common_1.Param)('securityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getCurrentPrice", null);
__decorate([
    (0, common_1.Get)(':securityId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get market data', description: 'Get market data for a security on a specific date' }),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getMarketData", null);
__decorate([
    (0, common_1.Get)(':securityId/history'),
    (0, swagger_1.ApiOperation)({ summary: 'Get historical data', description: 'Get historical market data for a date range' }),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getHistoricalData", null);
__decorate([
    (0, common_1.Get)(':securityId/orderbook'),
    (0, swagger_1.ApiOperation)({ summary: 'Get order book', description: 'Get the current order book (bids/asks) for a security' }),
    __param(0, (0, common_1.Param)('securityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getOrderBook", null);
__decorate([
    (0, common_1.Get)(':securityId/trades'),
    (0, swagger_1.ApiOperation)({ summary: 'Get recent trades', description: 'Get recent trades for a security' }),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getRecentTrades", null);
__decorate([
    (0, common_1.Get)(':securityId/price-history'),
    (0, swagger_1.ApiOperation)({ summary: 'Get price history', description: 'Get price history for charts over a number of days' }),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getPriceHistory", null);
__decorate([
    (0, common_1.Get)('yield-curve'),
    (0, swagger_1.ApiOperation)({ summary: 'Get yield curve', description: 'Get the current government securities yield curve' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getYieldCurve", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, swagger_1.ApiOperation)({ summary: 'Get market statistics', description: 'Get overall market statistics for a date' }),
    __param(0, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getMarketStatistics", null);
__decorate([
    (0, common_1.Get)(':securityId/vwap'),
    (0, swagger_1.ApiOperation)({ summary: 'Calculate VWAP', description: 'Calculate Volume Weighted Average Price for a security' }),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "calculateVWAP", null);
__decorate([
    (0, common_1.Get)(':securityId/ytm'),
    (0, swagger_1.ApiOperation)({ summary: 'Calculate YTM', description: 'Calculate Yield to Maturity for a bond security' }),
    __param(0, (0, common_1.Param)('securityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "calculateYTM", null);
exports.MarketDataController = MarketDataController = __decorate([
    (0, swagger_1.ApiTags)('Market Data'),
    (0, common_1.Controller)('market-data'),
    __metadata("design:paramtypes", [market_data_service_1.MarketDataService])
], MarketDataController);
//# sourceMappingURL=market-data.controller.js.map