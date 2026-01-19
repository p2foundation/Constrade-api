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
exports.MarketDataService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let MarketDataService = class MarketDataService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getCurrentPrice(securityId) {
        const marketData = await this.prisma.marketData.findFirst({
            where: { securityId },
            orderBy: { date: 'desc' },
        });
        if (!marketData) {
            throw new common_1.NotFoundException('Market data not found for this security');
        }
        return marketData.lastPrice;
    }
    async getMarketData(securityId, date) {
        const targetDate = date || new Date();
        targetDate.setHours(0, 0, 0, 0);
        const marketData = await this.prisma.marketData.findUnique({
            where: {
                securityId_date: {
                    securityId,
                    date: targetDate,
                },
            },
            include: {
                security: true,
            },
        });
        if (!marketData) {
            return this.prisma.marketData.findFirst({
                where: { securityId },
                orderBy: { date: 'desc' },
                include: {
                    security: true,
                },
            });
        }
        return marketData;
    }
    async getHistoricalData(securityId, from, to) {
        const data = await this.prisma.marketData.findMany({
            where: {
                securityId,
                date: {
                    gte: from,
                    lte: to,
                },
            },
            orderBy: {
                date: 'asc',
            },
            include: {
                security: true,
            },
        });
        return data;
    }
    async getOrderBook(securityId) {
        const buyOrders = await this.prisma.orderBook.findMany({
            where: {
                securityId,
                side: 'BUY',
            },
            orderBy: {
                price: 'desc',
            },
            take: 10,
        });
        const sellOrders = await this.prisma.orderBook.findMany({
            where: {
                securityId,
                side: 'SELL',
            },
            orderBy: {
                price: 'asc',
            },
            take: 10,
        });
        const bestBid = buyOrders[0]?.price || null;
        const bestAsk = sellOrders[0]?.price || null;
        const spread = bestBid && bestAsk ? bestAsk - bestBid : null;
        return {
            securityId,
            bids: buyOrders,
            asks: sellOrders,
            bestBid,
            bestAsk,
            spread,
            timestamp: new Date(),
        };
    }
    async getYieldCurve() {
        const securities = await this.prisma.security.findMany({
            where: { isActive: true },
            include: {
                marketData: {
                    orderBy: { date: 'desc' },
                    take: 1,
                },
            },
        });
        const yieldCurve = securities
            .filter((s) => s.marketData.length > 0 && s.marketData[0].ytm)
            .map((s) => {
            const daysToMaturity = Math.floor((s.maturityDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            return {
                securityId: s.id,
                securityCode: s.code,
                securityName: s.name,
                tenor: daysToMaturity,
                ytm: s.marketData[0].ytm,
                price: s.marketData[0].lastPrice,
                maturityDate: s.maturityDate,
            };
        })
            .sort((a, b) => a.tenor - b.tenor);
        return yieldCurve;
    }
    async getMarketStatistics(date) {
        const targetDate = date || new Date();
        targetDate.setHours(0, 0, 0, 0);
        const marketData = await this.prisma.marketData.findMany({
            where: { date: targetDate },
            include: {
                security: true,
            },
        });
        const totalVolume = marketData.reduce((sum, d) => sum + d.volume, 0);
        const totalValue = marketData.reduce((sum, d) => sum + d.value, 0);
        const totalTrades = marketData.reduce((sum, d) => sum + d.trades, 0);
        const advancers = marketData.filter((d) => (d.change || 0) > 0).length;
        const decliners = marketData.filter((d) => (d.change || 0) < 0).length;
        const unchanged = marketData.filter((d) => (d.change || 0) === 0).length;
        const topGainers = [...marketData]
            .sort((a, b) => (b.changePercent || 0) - (a.changePercent || 0))
            .slice(0, 5);
        const topLosers = [...marketData]
            .sort((a, b) => (a.changePercent || 0) - (b.changePercent || 0))
            .slice(0, 5);
        const mostActive = [...marketData].sort((a, b) => b.volume - a.volume).slice(0, 5);
        return {
            date: targetDate,
            summary: {
                totalVolume,
                totalValue,
                totalTrades,
                averagePrice: totalVolume > 0 ? totalValue / totalVolume : 0,
                securitiesTraded: marketData.length,
            },
            breadth: {
                advancers,
                decliners,
                unchanged,
                advanceDeclineRatio: decliners > 0 ? advancers / decliners : advancers,
            },
            topGainers,
            topLosers,
            mostActive,
        };
    }
    async getRecentTrades(securityId, limit = 20) {
        const trades = await this.prisma.trade.findMany({
            where: {
                securityId,
                status: 'EXECUTED',
            },
            orderBy: {
                tradeDate: 'desc',
            },
            take: limit,
            select: {
                id: true,
                tradeNumber: true,
                quantity: true,
                price: true,
                amount: true,
                tradeDate: true,
            },
        });
        return trades;
    }
    async calculateVWAP(securityId, date) {
        const targetDate = date || new Date();
        targetDate.setHours(0, 0, 0, 0);
        const marketData = await this.prisma.marketData.findUnique({
            where: {
                securityId_date: {
                    securityId,
                    date: targetDate,
                },
            },
        });
        return marketData?.vwap || 0;
    }
    async calculateYTM(securityId) {
        const security = await this.prisma.security.findUnique({
            where: { id: securityId },
            include: {
                marketData: {
                    orderBy: { date: 'desc' },
                    take: 1,
                },
            },
        });
        if (!security || security.marketData.length === 0) {
            return 0;
        }
        if (security.marketData[0].ytm) {
            return security.marketData[0].ytm;
        }
        const currentPrice = security.marketData[0].lastPrice;
        const faceValue = security.faceValue;
        const couponRate = security.couponRate || 0;
        const yearsToMaturity = (security.maturityDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 365);
        const annualCoupon = faceValue * couponRate;
        const ytm = (annualCoupon + (faceValue - currentPrice) / yearsToMaturity) /
            ((faceValue + currentPrice) / 2);
        return ytm * 100;
    }
    async getPriceHistory(securityId, days = 30) {
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - days);
        const data = await this.prisma.marketData.findMany({
            where: {
                securityId,
                date: {
                    gte: fromDate,
                },
            },
            orderBy: {
                date: 'asc',
            },
            select: {
                date: true,
                openPrice: true,
                highPrice: true,
                lowPrice: true,
                closePrice: true,
                volume: true,
            },
        });
        return data;
    }
};
exports.MarketDataService = MarketDataService;
exports.MarketDataService = MarketDataService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MarketDataService);
//# sourceMappingURL=market-data.service.js.map