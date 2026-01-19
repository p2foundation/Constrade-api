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
var PortfolioService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PortfolioService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notification_service_1 = require("../notification/notification.service");
let PortfolioService = PortfolioService_1 = class PortfolioService {
    prisma;
    notificationService;
    logger = new common_1.Logger(PortfolioService_1.name);
    constructor(prisma, notificationService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
    }
    async getUserPortfolio(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                holdings: {
                    where: {
                        isMatured: false,
                        isRedeemed: false,
                    },
                    include: {
                        security: true,
                    },
                    orderBy: {
                        maturityDate: 'asc',
                    },
                },
                transactions: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                    take: 10,
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const totalValue = user.holdings.reduce((sum, holding) => sum + holding.amount, 0);
        const totalReturns = user.holdings.reduce((sum, holding) => {
            return sum + (holding.amount - holding.amount * 0.8);
        }, 0);
        const returnPercentage = totalValue > 0 ? (totalReturns / (totalValue - totalReturns)) * 100 : 0;
        const holdingsByType = user.holdings.reduce((acc, holding) => {
            const type = holding.security.type;
            if (!acc[type]) {
                acc[type] = [];
            }
            acc[type].push(holding);
            return acc;
        }, {});
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
        const upcomingMaturities = user.holdings.filter(holding => new Date(holding.maturityDate) <= thirtyDaysFromNow);
        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                isKycVerified: user.isKycVerified,
            },
            summary: {
                totalValue,
                totalReturns,
                returnPercentage: parseFloat(returnPercentage.toFixed(2)),
                activeInvestments: user.holdings.length,
                upcomingMaturities: upcomingMaturities.length,
            },
            holdings: user.holdings,
            holdingsByType,
            recentTransactions: user.transactions,
            upcomingMaturities,
        };
    }
    async getUserHoldings(userId) {
        return this.prisma.holding.findMany({
            where: {
                userId,
                isMatured: false,
                isRedeemed: false,
            },
            include: {
                security: true,
            },
            orderBy: {
                purchaseDate: 'desc',
            },
        });
    }
    async getHoldingById(holdingId, userId) {
        const holding = await this.prisma.holding.findFirst({
            where: {
                id: holdingId,
                userId,
            },
            include: {
                security: true,
                transactions: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
        });
        if (!holding) {
            throw new common_1.NotFoundException('Holding not found');
        }
        return holding;
    }
    async getUserTransactions(userId, limit = 50, offset = 0) {
        const [transactions, total] = await Promise.all([
            this.prisma.transaction.findMany({
                where: { userId },
                include: {
                    security: {
                        select: {
                            id: true,
                            name: true,
                            code: true,
                            type: true,
                        },
                    },
                    bankAccount: {
                        select: {
                            id: true,
                            bankName: true,
                            accountNumber: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
                take: limit,
                skip: offset,
            }),
            this.prisma.transaction.count({
                where: { userId },
            }),
        ]);
        return {
            transactions,
            total,
            hasMore: total > offset + limit,
        };
    }
    async getPortfolioPerformance(userId, period = '1M') {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                holdings: {
                    include: {
                        security: true,
                    },
                },
                transactions: {
                    where: {
                        type: {
                            in: ['BID', 'DEPOSIT'],
                        },
                    },
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const performanceData = this.calculatePerformanceData(user.transactions, user.holdings, period);
        return {
            period,
            currentValue: user.holdings.reduce((sum, holding) => sum + holding.amount, 0),
            totalInvested: user.transactions
                .filter(t => t.type === 'BID')
                .reduce((sum, t) => sum + t.amount, 0),
            performanceData,
        };
    }
    async getPortfolioAnalytics(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                holdings: {
                    where: {
                        isMatured: false,
                        isRedeemed: false,
                    },
                    include: {
                        security: true,
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const totalValue = user.holdings.reduce((sum, holding) => sum + holding.amount, 0);
        const assetAllocation = user.holdings.reduce((acc, holding) => {
            const type = holding.security.type;
            if (!acc[type]) {
                acc[type] = { value: 0, percentage: 0, count: 0 };
            }
            acc[type].value += holding.amount;
            acc[type].count += 1;
            return acc;
        }, {});
        Object.keys(assetAllocation).forEach(type => {
            assetAllocation[type].percentage = totalValue > 0
                ? (assetAllocation[type].value / totalValue) * 100
                : 0;
        });
        const maturityLadder = this.createMaturityLadder(user.holdings);
        const yieldDistribution = user.holdings.map(holding => ({
            securityName: holding.security.name,
            securityCode: holding.security.code,
            yield: holding.security.type.includes('BILL') ? 24.5 : holding.couponRate || 22.5,
            value: holding.amount,
            maturityDate: holding.maturityDate,
        }));
        const riskAnalysis = this.performRiskAnalysis(user.holdings);
        return {
            assetAllocation,
            maturityLadder,
            yieldDistribution,
            riskAnalysis,
            summary: {
                totalValue,
                totalHoldings: user.holdings.length,
                averageYield: this.calculateAverageYield(user.holdings),
                duration: this.calculatePortfolioDuration(user.holdings),
            },
        };
    }
    async exportPortfolioStatement(userId, format = 'PDF') {
        const portfolio = await this.getUserPortfolio(userId);
        return {
            format,
            data: portfolio,
            generatedAt: new Date(),
            fileName: `portfolio-statement-${userId}-${Date.now()}.${format.toLowerCase()}`,
        };
    }
    async downloadTaxCertificate(userId, year) {
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31);
        const transactions = await this.prisma.transaction.findMany({
            where: {
                userId,
                type: {
                    in: ['INTEREST_PAYMENT', 'MATURITY_PAYMENT'],
                },
                createdAt: {
                    gte: startDate,
                    lte: endDate,
                },
                status: 'COMPLETED',
            },
            include: {
                security: {
                    select: {
                        name: true,
                        code: true,
                        type: true,
                    },
                },
            },
        });
        const totalInterest = transactions.reduce((sum, t) => sum + t.amount, 0);
        const taxWithheld = totalInterest * 0.08;
        return {
            year,
            userId,
            totalInterest,
            taxWithheld,
            netInterest: totalInterest - taxWithheld,
            transactions,
            generatedAt: new Date(),
            fileName: `tax-certificate-${userId}-${year}.pdf`,
        };
    }
    calculatePerformanceData(transactions, holdings, period) {
        const periods = {
            '1W': 7,
            '1M': 30,
            '3M': 90,
            '6M': 180,
            '1Y': 365,
            'ALL': 3650,
        };
        const days = periods[period] || 30;
        const data = [];
        for (let i = days; i >= 0; i -= Math.max(1, Math.floor(days / 12))) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const value = holdings.reduce((sum, holding) => {
                const daysHeld = Math.floor((date.getTime() - new Date(holding.purchaseDate).getTime()) / (1000 * 60 * 60 * 24));
                const accruedInterest = (holding.amount * (holding.couponRate || 0.24) * daysHeld) / 36500;
                return sum + holding.amount + accruedInterest;
            }, 0);
            data.push({
                date: date.toISOString().split('T')[0],
                value: parseFloat(value.toFixed(2)),
            });
        }
        return data;
    }
    createMaturityLadder(holdings) {
        const ladder = {
            '0-3M': { value: 0, count: 0 },
            '3-6M': { value: 0, count: 0 },
            '6-12M': { value: 0, count: 0 },
            '1-3Y': { value: 0, count: 0 },
            '3-5Y': { value: 0, count: 0 },
            '5Y+': { value: 0, count: 0 },
        };
        const now = new Date();
        holdings.forEach(holding => {
            const daysToMaturity = Math.ceil((new Date(holding.maturityDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            if (daysToMaturity <= 90)
                ladder['0-3M'].value += holding.amount, ladder['0-3M'].count++;
            else if (daysToMaturity <= 180)
                ladder['3-6M'].value += holding.amount, ladder['3-6M'].count++;
            else if (daysToMaturity <= 365)
                ladder['6-12M'].value += holding.amount, ladder['6-12M'].count++;
            else if (daysToMaturity <= 1095)
                ladder['1-3Y'].value += holding.amount, ladder['1-3Y'].count++;
            else if (daysToMaturity <= 1825)
                ladder['3-5Y'].value += holding.amount, ladder['3-5Y'].count++;
            else
                ladder['5Y+'].value += holding.amount, ladder['5Y+'].count++;
        });
        return ladder;
    }
    performRiskAnalysis(holdings) {
        const totalValue = holdings.reduce((sum, holding) => sum + holding.amount, 0);
        const largestHolding = Math.max(...holdings.map(h => h.amount));
        const concentrationRisk = totalValue > 0 ? (largestHolding / totalValue) * 100 : 0;
        const avgDaysToMaturity = holdings.reduce((sum, holding) => {
            const days = Math.ceil((new Date(holding.maturityDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            return sum + days;
        }, 0) / holdings.length;
        const creditRisk = 'LOW';
        const liquidityRisk = avgDaysToMaturity > 1825 ? 'MEDIUM' : 'LOW';
        return {
            concentrationRisk: parseFloat(concentrationRisk.toFixed(2)),
            durationRisk: parseFloat(avgDaysToMaturity.toFixed(0)),
            creditRisk,
            liquidityRisk,
            overallRisk: concentrationRisk > 50 ? 'HIGH' : avgDaysToMaturity > 1825 ? 'MEDIUM' : 'LOW',
        };
    }
    calculateAverageYield(holdings) {
        if (holdings.length === 0)
            return 0;
        const totalYield = holdings.reduce((sum, holding) => {
            return sum + (holding.couponRate || (holding.security.type.includes('BILL') ? 24.5 : 22.5));
        }, 0);
        return parseFloat((totalYield / holdings.length).toFixed(2));
    }
    calculatePortfolioDuration(holdings) {
        if (holdings.length === 0)
            return 0;
        const totalValue = holdings.reduce((sum, holding) => sum + holding.amount, 0);
        const weightedDuration = holdings.reduce((sum, holding) => {
            const daysToMaturity = Math.ceil((new Date(holding.maturityDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            const yearsToMaturity = daysToMaturity / 365;
            const weight = holding.amount / totalValue;
            return sum + (yearsToMaturity * weight);
        }, 0);
        return parseFloat(weightedDuration.toFixed(2));
    }
    async checkUpcomingMaturities() {
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
        const upcomingMaturities = await this.prisma.holding.findMany({
            where: {
                maturityDate: {
                    lte: sevenDaysFromNow,
                },
                isMatured: false,
                isRedeemed: false,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
                security: {
                    select: {
                        name: true,
                        code: true,
                        type: true,
                    },
                },
            },
        });
        for (const holding of upcomingMaturities) {
            await this.notificationService.sendMaturityNotification(holding.userId, holding.security.name, holding.maturityDate, holding.amount);
        }
        return {
            count: upcomingMaturities.length,
            maturities: upcomingMaturities,
        };
    }
};
exports.PortfolioService = PortfolioService;
exports.PortfolioService = PortfolioService = PortfolioService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService])
], PortfolioService);
//# sourceMappingURL=portfolio.service.js.map