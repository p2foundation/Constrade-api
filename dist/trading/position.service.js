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
exports.PositionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PositionService = class PositionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPosition(userId, securityId) {
        const position = await this.prisma.position.findUnique({
            where: {
                userId_securityId: {
                    userId,
                    securityId,
                },
            },
            include: {
                security: true,
            },
        });
        if (!position) {
            return null;
        }
        await this.updatePositionMarketValue(position);
        return position;
    }
    async getAllPositions(userId) {
        const positions = await this.prisma.position.findMany({
            where: { userId },
            include: {
                security: true,
            },
        });
        for (const position of positions) {
            await this.updatePositionMarketValue(position);
        }
        return positions;
    }
    async lockPosition(userId, securityId, quantity) {
        const position = await this.prisma.position.findUnique({
            where: {
                userId_securityId: {
                    userId,
                    securityId,
                },
            },
        });
        if (!position) {
            throw new common_1.NotFoundException('Position not found');
        }
        if (position.availableQuantity < quantity) {
            throw new common_1.BadRequestException(`Insufficient available quantity. Available: ${position.availableQuantity}, Required: ${quantity}`);
        }
        await this.prisma.position.update({
            where: { id: position.id },
            data: {
                availableQuantity: position.availableQuantity - quantity,
                lockedQuantity: position.lockedQuantity + quantity,
            },
        });
    }
    async unlockPosition(userId, securityId, quantity) {
        const position = await this.prisma.position.findUnique({
            where: {
                userId_securityId: {
                    userId,
                    securityId,
                },
            },
        });
        if (!position) {
            throw new common_1.NotFoundException('Position not found');
        }
        if (position.lockedQuantity < quantity) {
            throw new common_1.BadRequestException(`Cannot unlock more than locked quantity. Locked: ${position.lockedQuantity}, Requested: ${quantity}`);
        }
        await this.prisma.position.update({
            where: { id: position.id },
            data: {
                availableQuantity: position.availableQuantity + quantity,
                lockedQuantity: position.lockedQuantity - quantity,
            },
        });
    }
    async calculateUnrealizedPnL(position) {
        if (!position.currentPrice) {
            return 0;
        }
        const marketValue = position.quantity * position.currentPrice;
        const unrealizedPnL = marketValue - position.totalCost;
        return unrealizedPnL;
    }
    async getPortfolioValue(userId) {
        const positions = await this.getAllPositions(userId);
        const totalValue = positions.reduce((sum, position) => {
            return sum + (position.marketValue || 0);
        }, 0);
        return totalValue;
    }
    async checkPositionLimits(userId, securityId, quantity) {
        const position = await this.getPosition(userId, securityId);
        if (!position) {
            return false;
        }
        return position.availableQuantity >= quantity;
    }
    async updatePositionMarketValue(position) {
        const marketData = await this.prisma.marketData.findFirst({
            where: { securityId: position.securityId },
            orderBy: { date: 'desc' },
        });
        if (marketData) {
            const currentPrice = marketData.lastPrice;
            const marketValue = position.quantity * currentPrice;
            const unrealizedPnL = marketValue - position.totalCost;
            await this.prisma.position.update({
                where: { id: position.id },
                data: {
                    currentPrice,
                    marketValue,
                    unrealizedPnL,
                    lastUpdated: new Date(),
                },
            });
            position.currentPrice = currentPrice;
            position.marketValue = marketValue;
            position.unrealizedPnL = unrealizedPnL;
        }
    }
    async getPositionSummary(userId) {
        const positions = await this.getAllPositions(userId);
        const totalCost = positions.reduce((sum, p) => sum + p.totalCost, 0);
        const totalMarketValue = positions.reduce((sum, p) => sum + (p.marketValue || 0), 0);
        const totalUnrealizedPnL = positions.reduce((sum, p) => sum + (p.unrealizedPnL || 0), 0);
        const totalRealizedPnL = positions.reduce((sum, p) => sum + p.realizedPnL, 0);
        const totalPnL = totalUnrealizedPnL + totalRealizedPnL;
        return {
            positions,
            summary: {
                totalCost,
                totalMarketValue,
                totalUnrealizedPnL,
                totalRealizedPnL,
                totalPnL,
                returnPercent: totalCost > 0 ? (totalPnL / totalCost) * 100 : 0,
            },
        };
    }
};
exports.PositionService = PositionService;
exports.PositionService = PositionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PositionService);
//# sourceMappingURL=position.service.js.map