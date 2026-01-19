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
var TradingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const place_order_dto_1 = require("./dto/place-order.dto");
const matching_engine_service_1 = require("./matching-engine.service");
const position_service_1 = require("./position.service");
let TradingService = TradingService_1 = class TradingService {
    prisma;
    matchingEngine;
    positionService;
    logger = new common_1.Logger(TradingService_1.name);
    constructor(prisma, matchingEngine, positionService) {
        this.prisma = prisma;
        this.matchingEngine = matchingEngine;
        this.positionService = positionService;
    }
    async placeOrder(userId, dto) {
        this.logger.log(`Place order request | userId=${userId} side=${dto.side} type=${dto.type} securityId=${dto.securityId} qty=${dto.quantity} price=${dto.price ?? 'MKT'}`);
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            this.logger.warn(`Place order failed – user not found | userId=${userId}`);
            throw new common_1.NotFoundException('User not found');
        }
        if (!user.isKycVerified) {
            this.logger.warn(`Place order blocked – KYC not verified | userId=${userId}`);
            throw new common_1.ForbiddenException('KYC verification required to trade');
        }
        if (user.csdAccountStatus !== 'ACTIVE') {
            this.logger.warn(`Place order blocked – CSD account not active | userId=${userId} csdStatus=${user.csdAccountStatus}`);
            throw new common_1.ForbiddenException('Active CSD account required to trade');
        }
        const security = await this.prisma.security.findUnique({
            where: { id: dto.securityId },
        });
        if (!security) {
            this.logger.warn(`Place order failed – security not found | securityId=${dto.securityId}`);
            throw new common_1.NotFoundException('Security not found');
        }
        if (!security.isActive) {
            this.logger.warn(`Place order blocked – inactive security | securityId=${dto.securityId}`);
            throw new common_1.BadRequestException('Security is not available for trading');
        }
        this.validateOrderParams(dto);
        this.checkTradingHours();
        if (dto.side === place_order_dto_1.OrderSide.BUY) {
            await this.checkFundsAvailability(userId, dto);
        }
        if (dto.side === place_order_dto_1.OrderSide.SELL) {
            await this.checkPositionAvailability(userId, dto.securityId, dto.quantity);
        }
        const orderNumber = await this.generateOrderNumber();
        const remainingQuantity = dto.quantity;
        const order = await this.prisma.order.create({
            data: {
                orderNumber,
                userId,
                securityId: dto.securityId,
                side: dto.side,
                type: dto.type,
                quantity: dto.quantity,
                price: dto.price,
                stopPrice: dto.stopPrice,
                remainingQuantity,
                timeInForce: dto.timeInForce || 'GTC',
                clientReference: dto.clientReference,
                notes: dto.notes,
                status: 'PENDING',
                placedAt: new Date(),
            },
            include: {
                security: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
        if (dto.side === place_order_dto_1.OrderSide.SELL) {
            await this.positionService.lockPosition(userId, dto.securityId, dto.quantity);
        }
        await this.prisma.order.update({
            where: { id: order.id },
            data: { status: 'OPEN' },
        });
        this.logger.log(`Order created and opened | orderId=${order.id} orderNumber=${orderNumber} userId=${userId} side=${dto.side} qty=${dto.quantity}`);
        try {
            const trades = await this.matchingEngine.matchOrder(order);
            if (order.remainingQuantity === 0) {
                await this.prisma.order.update({
                    where: { id: order.id },
                    data: {
                        status: 'FILLED',
                        filledAt: new Date(),
                    },
                });
            }
            else if (order.filledQuantity > 0) {
                await this.prisma.order.update({
                    where: { id: order.id },
                    data: { status: 'PARTIALLY_FILLED' },
                });
            }
            this.logger.log(`Order processing completed | orderId=${order.id} trades=${trades.length}`);
            return { order, trades };
        }
        catch (error) {
            return { order, trades: [] };
        }
    }
    async cancelOrder(userId, orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { security: true },
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (order.userId !== userId) {
            throw new common_1.ForbiddenException('You can only cancel your own orders');
        }
        if (!['OPEN', 'PARTIALLY_FILLED'].includes(order.status)) {
            throw new common_1.BadRequestException('Order cannot be cancelled');
        }
        if (order.side === 'SELL' && order.remainingQuantity > 0) {
            await this.positionService.unlockPosition(userId, order.securityId, order.remainingQuantity);
        }
        const cancelledOrder = await this.prisma.order.update({
            where: { id: orderId },
            data: {
                status: 'CANCELLED',
                cancelledAt: new Date(),
            },
            include: {
                security: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
        return cancelledOrder;
    }
    async modifyOrder(userId, orderId, dto) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (order.userId !== userId) {
            throw new common_1.ForbiddenException('You can only modify your own orders');
        }
        if (!['OPEN', 'PARTIALLY_FILLED'].includes(order.status)) {
            throw new common_1.BadRequestException('Order cannot be modified');
        }
        if (order.type !== 'LIMIT') {
            throw new common_1.BadRequestException('Only limit orders can be modified');
        }
        let newRemainingQuantity = order.remainingQuantity;
        if (dto.quantity && dto.quantity !== order.quantity) {
            const filledQuantity = order.quantity - order.remainingQuantity;
            newRemainingQuantity = dto.quantity - filledQuantity;
            if (newRemainingQuantity < 0) {
                throw new common_1.BadRequestException('New quantity cannot be less than filled quantity');
            }
            if (order.side === 'SELL') {
                const quantityDiff = newRemainingQuantity - order.remainingQuantity;
                if (quantityDiff > 0) {
                    await this.positionService.lockPosition(userId, order.securityId, quantityDiff);
                }
                else if (quantityDiff < 0) {
                    await this.positionService.unlockPosition(userId, order.securityId, Math.abs(quantityDiff));
                }
            }
        }
        const updatedOrder = await this.prisma.order.update({
            where: { id: orderId },
            data: {
                quantity: dto.quantity || order.quantity,
                price: dto.price !== undefined ? dto.price : order.price,
                stopPrice: dto.stopPrice !== undefined ? dto.stopPrice : order.stopPrice,
                remainingQuantity: newRemainingQuantity,
            },
            include: {
                security: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
        return updatedOrder;
    }
    async getOrders(userId, filters) {
        const where = { userId };
        if (filters?.status) {
            where.status = filters.status;
        }
        if (filters?.securityId) {
            where.securityId = filters.securityId;
        }
        if (filters?.side) {
            where.side = filters.side;
        }
        if (filters?.from || filters?.to) {
            where.placedAt = {};
            if (filters.from) {
                where.placedAt.gte = filters.from;
            }
            if (filters.to) {
                where.placedAt.lte = filters.to;
            }
        }
        const orders = await this.prisma.order.findMany({
            where,
            include: {
                security: true,
            },
            orderBy: {
                placedAt: 'desc',
            },
        });
        return orders;
    }
    async getOrderDetails(userId, orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                security: true,
                buyTrades: {
                    include: {
                        security: true,
                    },
                },
                sellTrades: {
                    include: {
                        security: true,
                    },
                },
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (order.userId !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return order;
    }
    async getTrades(userId, filters) {
        const where = {
            OR: [
                { buyerId: userId },
                { sellerId: userId },
            ],
        };
        if (filters?.securityId) {
            where.securityId = filters.securityId;
        }
        if (filters?.from || filters?.to) {
            where.tradeDate = {};
            if (filters.from) {
                where.tradeDate.gte = filters.from;
            }
            if (filters.to) {
                where.tradeDate.lte = filters.to;
            }
        }
        const trades = await this.prisma.trade.findMany({
            where,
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
            orderBy: {
                tradeDate: 'desc',
            },
        });
        return trades;
    }
    async getTradeDetails(userId, tradeId) {
        const trade = await this.prisma.trade.findUnique({
            where: { id: tradeId },
            include: {
                security: true,
                buyOrder: true,
                sellOrder: true,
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
        if (!trade) {
            throw new common_1.NotFoundException('Trade not found');
        }
        if (trade.buyerId !== userId && trade.sellerId !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return trade;
    }
    validateOrderParams(dto) {
        if (dto.type === place_order_dto_1.OrderType.LIMIT && !dto.price) {
            throw new common_1.BadRequestException('Limit orders must specify a price');
        }
        if ((dto.type === place_order_dto_1.OrderType.STOP_LOSS || dto.type === place_order_dto_1.OrderType.STOP_LIMIT) && !dto.stopPrice) {
            throw new common_1.BadRequestException('Stop orders must specify a stop price');
        }
        if (dto.type === place_order_dto_1.OrderType.STOP_LIMIT && (!dto.price || !dto.stopPrice)) {
            throw new common_1.BadRequestException('Stop-limit orders must specify both price and stop price');
        }
        if (dto.type === place_order_dto_1.OrderType.MARKET && dto.price) {
            throw new common_1.BadRequestException('Market orders should not specify a price');
        }
    }
    checkTradingHours() {
        if (process.env.ALLOW_AFTER_HOURS_TRADING === '1') {
            return;
        }
        const now = new Date();
        const hour = now.getUTCHours();
        if (hour < 10 || hour >= 15) {
            throw new common_1.BadRequestException('Trading is only allowed between 10:00 AM and 3:00 PM GMT');
        }
        const day = now.getUTCDay();
        if (day === 0 || day === 6) {
            throw new common_1.BadRequestException('Trading is not allowed on weekends');
        }
    }
    async checkFundsAvailability(userId, dto) {
        let estimatedPrice = dto.price;
        if (dto.type === place_order_dto_1.OrderType.MARKET) {
            const marketData = await this.prisma.marketData.findFirst({
                where: { securityId: dto.securityId },
                orderBy: { date: 'desc' },
            });
            if (!marketData) {
                throw new common_1.BadRequestException('Unable to determine market price');
            }
            estimatedPrice = marketData.lastPrice;
        }
        const estimatedAmount = dto.quantity * estimatedPrice;
        const estimatedFees = estimatedAmount * 0.0048;
        const totalRequired = estimatedAmount + estimatedFees;
    }
    async checkPositionAvailability(userId, securityId, quantity) {
        const position = await this.prisma.position.findUnique({
            where: {
                userId_securityId: {
                    userId,
                    securityId,
                },
            },
        });
        if (!position) {
            throw new common_1.BadRequestException('You do not own this security');
        }
        if (position.availableQuantity < quantity) {
            throw new common_1.BadRequestException(`Insufficient available quantity. Available: ${position.availableQuantity}, Required: ${quantity}`);
        }
    }
    async generateOrderNumber() {
        const year = new Date().getFullYear();
        const count = await this.prisma.order.count({
            where: {
                orderNumber: {
                    startsWith: `ORD-${year}-`,
                },
            },
        });
        const orderNumber = `ORD-${year}-${String(count + 1).padStart(6, '0')}`;
        return orderNumber;
    }
};
exports.TradingService = TradingService;
exports.TradingService = TradingService = TradingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        matching_engine_service_1.MatchingEngineService,
        position_service_1.PositionService])
], TradingService);
//# sourceMappingURL=trading.service.js.map