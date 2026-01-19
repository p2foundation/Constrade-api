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
var MatchingEngineService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchingEngineService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const contracts_service_1 = require("../admin/contracts/contracts.service");
let MatchingEngineService = MatchingEngineService_1 = class MatchingEngineService {
    prisma;
    contractsService;
    logger = new common_1.Logger(MatchingEngineService_1.name);
    FEE_RATES = {
        commission: 0.0025,
        stampDuty: 0.0015,
        secFee: 0.0005,
        gseFee: 0.0003,
    };
    constructor(prisma, contractsService) {
        this.prisma = prisma;
        this.contractsService = contractsService;
    }
    async matchOrder(order) {
        this.logger.log(`Matching order | orderId=${order.id} orderNumber=${order.orderNumber} side=${order.side} qty=${order.quantity} price=${order.price || 'MARKET'}`);
        const trades = [];
        try {
            switch (order.type) {
                case 'MARKET':
                    return await this.executeMarketOrder(order);
                case 'LIMIT':
                    return await this.executeLimitOrder(order);
                case 'STOP_LOSS':
                case 'STOP_LIMIT':
                    return [];
                default:
                    this.logger.warn(`Unknown order type: ${order.type}`);
                    return [];
            }
        }
        catch (error) {
            this.logger.error(`Error matching order ${order.orderNumber}:`, error);
            throw error;
        }
    }
    async executeMarketOrder(order) {
        const trades = [];
        let remainingQuantity = order.quantity;
        const oppositeOrders = await this.getOppositeOrders(order);
        for (const oppositeOrder of oppositeOrders) {
            if (remainingQuantity <= 0)
                break;
            if (!oppositeOrder.price)
                continue;
            const matchQuantity = Math.min(remainingQuantity, oppositeOrder.remainingQuantity);
            const matchPrice = oppositeOrder.price;
            const trade = await this.createTrade(order, oppositeOrder, matchQuantity, matchPrice);
            trades.push(trade);
            remainingQuantity -= matchQuantity;
            await this.updateOrderQuantities(order, oppositeOrder, matchQuantity);
        }
        return trades;
    }
    async executeLimitOrder(order) {
        const trades = [];
        let remainingQuantity = order.remainingQuantity;
        const oppositeOrders = await this.getOppositeOrders(order);
        for (const oppositeOrder of oppositeOrders) {
            if (remainingQuantity <= 0)
                break;
            if (!oppositeOrder.price)
                continue;
            const pricesCross = order.side === 'BUY'
                ? order.price >= oppositeOrder.price
                : order.price <= oppositeOrder.price;
            if (!pricesCross)
                break;
            const matchQuantity = Math.min(remainingQuantity, oppositeOrder.remainingQuantity);
            const matchPrice = oppositeOrder.price;
            const trade = await this.createTrade(order, oppositeOrder, matchQuantity, matchPrice);
            trades.push(trade);
            remainingQuantity -= matchQuantity;
            await this.updateOrderQuantities(order, oppositeOrder, matchQuantity);
        }
        return trades;
    }
    async getOppositeOrders(order) {
        const oppositeSide = order.side === 'BUY' ? 'SELL' : 'BUY';
        const orders = await this.prisma.order.findMany({
            where: {
                securityId: order.securityId,
                side: oppositeSide,
                status: {
                    in: ['OPEN', 'PARTIALLY_FILLED'],
                },
                remainingQuantity: {
                    gt: 0,
                },
            },
            orderBy: [
                { price: order.side === 'BUY' ? 'asc' : 'desc' },
                { placedAt: 'asc' },
            ],
        });
        return orders;
    }
    async createTrade(buyOrder, sellOrder, quantity, price) {
        const amount = quantity * price;
        const fees = this.calculateFees(amount);
        const netAmount = amount + fees.totalFees;
        const settlementDate = new Date();
        settlementDate.setDate(settlementDate.getDate() + 2);
        const tradeNumber = await this.generateTradeNumber();
        const actualBuyOrder = buyOrder.side === 'BUY' ? buyOrder : sellOrder;
        const actualSellOrder = buyOrder.side === 'SELL' ? buyOrder : sellOrder;
        const trade = await this.prisma.trade.create({
            data: {
                tradeNumber,
                buyOrderId: actualBuyOrder.id,
                sellOrderId: actualSellOrder.id,
                securityId: buyOrder.securityId,
                quantity,
                price,
                amount,
                buyerId: actualBuyOrder.userId,
                sellerId: actualSellOrder.userId,
                status: 'EXECUTED',
                settlementDate,
                settlementCycle: 'T+2',
                commission: fees.commission,
                stampDuty: fees.stampDuty,
                secFee: fees.secFee,
                gseFee: fees.gseFee,
                totalFees: fees.totalFees,
                netAmount,
                tradeDate: new Date(),
            },
            include: {
                security: true,
                buyer: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
                seller: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
        this.logger.log(`Trade executed: ${tradeNumber} - ${quantity} @ ${price} = ${amount} (Fees: ${fees.totalFees})`);
        try {
            await Promise.all([
                this.contractsService.generateTradeContract(trade.id, 'BUY'),
                this.contractsService.generateTradeContract(trade.id, 'SELL'),
            ]);
            this.logger.log(`Trade contracts generated for trade ${trade.id}`);
        }
        catch (error) {
            this.logger.error(`Failed to generate trade contracts for ${trade.id}:`, error);
        }
        await this.updatePositions(trade);
        await this.updateMarketData(trade);
        return trade;
    }
    async updateOrderQuantities(order1, order2, matchedQuantity) {
        const newRemaining1 = order1.remainingQuantity - matchedQuantity;
        const newFilled1 = order1.filledQuantity + matchedQuantity;
        const newStatus1 = newRemaining1 === 0 ? 'FILLED' : 'PARTIALLY_FILLED';
        await this.prisma.order.update({
            where: { id: order1.id },
            data: {
                filledQuantity: newFilled1,
                remainingQuantity: newRemaining1,
                status: newStatus1,
                filledAt: newRemaining1 === 0 ? new Date() : undefined,
                averagePrice: order1.averagePrice
                    ? (order1.averagePrice * order1.filledQuantity + order2.price * matchedQuantity) /
                        (order1.filledQuantity + matchedQuantity)
                    : order2.price,
            },
        });
        const newRemaining2 = order2.remainingQuantity - matchedQuantity;
        const newFilled2 = order2.filledQuantity + matchedQuantity;
        const newStatus2 = newRemaining2 === 0 ? 'FILLED' : 'PARTIALLY_FILLED';
        await this.prisma.order.update({
            where: { id: order2.id },
            data: {
                filledQuantity: newFilled2,
                remainingQuantity: newRemaining2,
                status: newStatus2,
                filledAt: newRemaining2 === 0 ? new Date() : undefined,
                averagePrice: order2.averagePrice
                    ? (order2.averagePrice * order2.filledQuantity + order2.price * matchedQuantity) /
                        (order2.filledQuantity + matchedQuantity)
                    : order2.price,
            },
        });
    }
    async updatePositions(trade) {
        await this.updatePosition(trade.buyerId, trade.securityId, trade.quantity, trade.price, 'BUY');
        await this.updatePosition(trade.sellerId, trade.securityId, -trade.quantity, trade.price, 'SELL');
    }
    async updatePosition(userId, securityId, quantityChange, price, side) {
        const existingPosition = await this.prisma.position.findUnique({
            where: {
                userId_securityId: {
                    userId,
                    securityId,
                },
            },
        });
        if (side === 'BUY') {
            if (existingPosition) {
                const newQuantity = existingPosition.quantity + quantityChange;
                const newTotalCost = existingPosition.totalCost + quantityChange * price;
                const newAverageCost = newTotalCost / newQuantity;
                await this.prisma.position.update({
                    where: { id: existingPosition.id },
                    data: {
                        quantity: newQuantity,
                        averageCost: newAverageCost,
                        totalCost: newTotalCost,
                        availableQuantity: newQuantity,
                        lastUpdated: new Date(),
                    },
                });
            }
            else {
                await this.prisma.position.create({
                    data: {
                        userId,
                        securityId,
                        quantity: quantityChange,
                        averageCost: price,
                        totalCost: quantityChange * price,
                        availableQuantity: quantityChange,
                        lockedQuantity: 0,
                        lastUpdated: new Date(),
                    },
                });
            }
        }
        else {
            if (existingPosition) {
                const newQuantity = existingPosition.quantity + quantityChange;
                const realizedPnL = (price - existingPosition.averageCost) * Math.abs(quantityChange);
                await this.prisma.position.update({
                    where: { id: existingPosition.id },
                    data: {
                        quantity: newQuantity,
                        availableQuantity: newQuantity,
                        lockedQuantity: Math.max(0, existingPosition.lockedQuantity + quantityChange),
                        realizedPnL: existingPosition.realizedPnL + realizedPnL,
                        lastUpdated: new Date(),
                    },
                });
            }
        }
    }
    async updateMarketData(trade) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const existingData = await this.prisma.marketData.findUnique({
            where: {
                securityId_date: {
                    securityId: trade.securityId,
                    date: today,
                },
            },
        });
        if (existingData) {
            const newVolume = existingData.volume + trade.quantity;
            const newValue = existingData.value + trade.amount;
            const newTrades = existingData.trades + 1;
            const newVwap = newValue / newVolume;
            await this.prisma.marketData.update({
                where: { id: existingData.id },
                data: {
                    lastPrice: trade.price,
                    highPrice: Math.max(existingData.highPrice || trade.price, trade.price),
                    lowPrice: Math.min(existingData.lowPrice || trade.price, trade.price),
                    closePrice: trade.price,
                    volume: newVolume,
                    value: newValue,
                    trades: newTrades,
                    vwap: newVwap,
                },
            });
        }
        else {
            await this.prisma.marketData.create({
                data: {
                    securityId: trade.securityId,
                    date: today,
                    openPrice: trade.price,
                    highPrice: trade.price,
                    lowPrice: trade.price,
                    closePrice: trade.price,
                    lastPrice: trade.price,
                    volume: trade.quantity,
                    value: trade.amount,
                    trades: 1,
                    vwap: trade.price,
                },
            });
        }
    }
    calculateFees(amount) {
        const commission = amount * this.FEE_RATES.commission;
        const stampDuty = amount * this.FEE_RATES.stampDuty;
        const secFee = amount * this.FEE_RATES.secFee;
        const gseFee = amount * this.FEE_RATES.gseFee;
        const totalFees = commission + stampDuty + secFee + gseFee;
        return {
            commission,
            stampDuty,
            secFee,
            gseFee,
            totalFees,
        };
    }
    async generateTradeNumber() {
        const year = new Date().getFullYear();
        const count = await this.prisma.trade.count({
            where: {
                tradeNumber: {
                    startsWith: `TRD-${year}-`,
                },
            },
        });
        return `TRD-${year}-${String(count + 1).padStart(6, '0')}`;
    }
};
exports.MatchingEngineService = MatchingEngineService;
exports.MatchingEngineService = MatchingEngineService = MatchingEngineService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        contracts_service_1.ContractsService])
], MatchingEngineService);
//# sourceMappingURL=matching-engine.service.js.map