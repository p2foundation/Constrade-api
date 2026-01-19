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
    __param(0, (0, common_1.Param)('securityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getCurrentPrice", null);
__decorate([
    (0, common_1.Get)(':securityId'),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getMarketData", null);
__decorate([
    (0, common_1.Get)(':securityId/history'),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getHistoricalData", null);
__decorate([
    (0, common_1.Get)(':securityId/orderbook'),
    __param(0, (0, common_1.Param)('securityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getOrderBook", null);
__decorate([
    (0, common_1.Get)(':securityId/trades'),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getRecentTrades", null);
__decorate([
    (0, common_1.Get)(':securityId/price-history'),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getPriceHistory", null);
__decorate([
    (0, common_1.Get)('yield-curve'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getYieldCurve", null);
__decorate([
    (0, common_1.Get)('statistics'),
    __param(0, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "getMarketStatistics", null);
__decorate([
    (0, common_1.Get)(':securityId/vwap'),
    __param(0, (0, common_1.Param)('securityId')),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "calculateVWAP", null);
__decorate([
    (0, common_1.Get)(':securityId/ytm'),
    __param(0, (0, common_1.Param)('securityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketDataController.prototype, "calculateYTM", null);
exports.MarketDataController = MarketDataController = __decorate([
    (0, common_1.Controller)('market-data'),
    __metadata("design:paramtypes", [market_data_service_1.MarketDataService])
], MarketDataController);
//# sourceMappingURL=market-data.controller.js.map