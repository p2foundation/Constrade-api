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
var SecuritiesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecuritiesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let SecuritiesService = SecuritiesService_1 = class SecuritiesService {
    prisma;
    logger = new common_1.Logger(SecuritiesService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createSecurity(createSecurityDto) {
        const { code, type, issueDate, maturityDate, couponRate, faceValue, minDenomination } = createSecurityDto;
        const existingSecurity = await this.prisma.security.findUnique({
            where: { code },
        });
        if (existingSecurity) {
            throw new common_1.BadRequestException('Security with this code already exists');
        }
        if (new Date(maturityDate) <= new Date(issueDate)) {
            throw new common_1.BadRequestException('Maturity date must be after issue date');
        }
        if (type === client_1.SecurityType.TREASURY_BILL && couponRate !== undefined) {
            throw new common_1.BadRequestException('Treasury Bills should not have coupon rates');
        }
        if ((type === client_1.SecurityType.TREASURY_BOND || type === client_1.SecurityType.FIXED_RATE_BOND) && !couponRate) {
            throw new common_1.BadRequestException('Bonds must have a coupon rate');
        }
        const security = await this.prisma.security.create({
            data: {
                ...createSecurityDto,
                issueDate: new Date(issueDate),
                maturityDate: new Date(maturityDate),
            },
        });
        this.logger.log(`Created security ${security.code} (${type})`);
        return security;
    }
    async getAllSecurities() {
        return this.prisma.security.findMany({
            where: {
                isActive: true,
            },
            include: {
                auctions: {
                    select: {
                        id: true,
                        auctionDate: true,
                        status: true,
                        cutoffYield: true,
                    },
                    orderBy: {
                        auctionDate: 'desc',
                    },
                    take: 3,
                },
                _count: {
                    select: {
                        holdings: true,
                        auctions: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async getSecurityById(id) {
        const security = await this.prisma.security.findUnique({
            where: { id },
            include: {
                auctions: {
                    include: {
                        bids: {
                            select: {
                                id: true,
                                amount: true,
                                yield: true,
                                status: true,
                            },
                        },
                    },
                    orderBy: {
                        auctionDate: 'desc',
                    },
                },
                holdings: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                email: true,
                                firstName: true,
                                lastName: true,
                            },
                        },
                    },
                    take: 10,
                },
            },
        });
        if (!security) {
            throw new common_1.NotFoundException('Security not found');
        }
        return security;
    }
    async updateSecurity(id, updateSecurityDto) {
        const security = await this.prisma.security.findUnique({
            where: { id },
        });
        if (!security) {
            throw new common_1.NotFoundException('Security not found');
        }
        const updatedSecurity = await this.prisma.security.update({
            where: { id },
            data: {
                ...updateSecurityDto,
                ...(updateSecurityDto.issueDate && { issueDate: new Date(updateSecurityDto.issueDate) }),
                ...(updateSecurityDto.maturityDate && { maturityDate: new Date(updateSecurityDto.maturityDate) }),
            },
        });
        this.logger.log(`Updated security ${security.code}`);
        return updatedSecurity;
    }
    async deactivateSecurity(id) {
        const security = await this.prisma.security.findUnique({
            where: { id },
        });
        if (!security) {
            throw new common_1.NotFoundException('Security not found');
        }
        const deactivatedSecurity = await this.prisma.security.update({
            where: { id },
            data: { isActive: false },
        });
        this.logger.log(`Deactivated security ${security.code}`);
        return deactivatedSecurity;
    }
    async getSecuritiesByType(type) {
        return this.prisma.security.findMany({
            where: {
                type,
                isActive: true,
            },
            orderBy: {
                maturityDate: 'asc',
            },
        });
    }
    async getTreasuryBills() {
        return this.getSecuritiesByType(client_1.SecurityType.TREASURY_BILL);
    }
    async getTreasuryBonds() {
        return this.prisma.security.findMany({
            where: {
                type: {
                    in: [client_1.SecurityType.TREASURY_BOND, client_1.SecurityType.FIXED_RATE_BOND],
                },
                isActive: true,
            },
            orderBy: {
                maturityDate: 'asc',
            },
        });
    }
    async getMarketStats() {
        const [totalSecurities, activeAuctions, totalHoldings, totalMarketValue,] = await Promise.all([
            this.prisma.security.count({
                where: { isActive: true },
            }),
            this.prisma.auction.count({
                where: { status: 'OPEN' },
            }),
            this.prisma.holding.count({
                where: { isMatured: false },
            }),
            this.prisma.holding.aggregate({
                _sum: { amount: true },
                where: { isMatured: false },
            }),
        ]);
        const recentAuctions = await this.prisma.auction.findMany({
            where: {
                status: 'SETTLED',
                cutoffYield: { not: null },
            },
            orderBy: { settlementDate: 'desc' },
            take: 10,
        });
        const avgYield = recentAuctions.length > 0
            ? recentAuctions.reduce((sum, auction) => sum + (auction.cutoffYield || 0), 0) / recentAuctions.length
            : 0;
        return {
            totalSecurities,
            activeAuctions,
            totalHoldings,
            totalMarketValue: totalMarketValue._sum.amount || 0,
            averageYield: parseFloat(avgYield.toFixed(2)),
        };
    }
    async getYieldCurve() {
        const recentAuctions = await this.prisma.auction.findMany({
            where: {
                status: 'SETTLED',
                cutoffYield: { not: null },
            },
            include: {
                security: {
                    select: {
                        code: true,
                        type: true,
                        maturityDate: true,
                    },
                },
            },
            orderBy: { settlementDate: 'desc' },
            take: 20,
        });
        const yieldCurvePoints = recentAuctions.map(auction => {
            const daysToMaturity = Math.ceil((new Date(auction.security.maturityDate).getTime() - new Date(auction.settlementDate).getTime())
                / (1000 * 60 * 60 * 24));
            return {
                securityCode: auction.security.code,
                type: auction.security.type,
                tenorDays: daysToMaturity,
                tenorYears: (daysToMaturity / 365).toFixed(1),
                yield: auction.cutoffYield,
                settlementDate: auction.settlementDate,
            };
        });
        yieldCurvePoints.sort((a, b) => a.tenorDays - b.tenorDays);
        return yieldCurvePoints;
    }
    async searchSecurities(query) {
        return this.prisma.security.findMany({
            where: {
                isActive: true,
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { code: { contains: query, mode: 'insensitive' } },
                ],
            },
            include: {
                auctions: {
                    select: {
                        id: true,
                        auctionDate: true,
                        status: true,
                        cutoffYield: true,
                    },
                    orderBy: {
                        auctionDate: 'desc',
                    },
                    take: 1,
                },
            },
        });
    }
    async getSecurityPerformance(id) {
        const security = await this.prisma.security.findUnique({
            where: { id },
            include: {
                auctions: {
                    where: {
                        status: 'SETTLED',
                        cutoffYield: { not: null },
                    },
                    orderBy: { settlementDate: 'asc' },
                },
            },
        });
        if (!security) {
            throw new common_1.NotFoundException('Security not found');
        }
        return {
            securityId: security.id,
            code: security.code,
            name: security.name,
            type: security.type,
            performance: security.auctions.map(auction => ({
                auctionDate: auction.auctionDate,
                settlementDate: auction.settlementDate,
                yield: auction.cutoffYield,
                price: auction.cutoffPrice,
            })),
        };
    }
    async createSampleSecurities() {
        const sampleSecurities = [
            {
                name: '91-Day Treasury Bill',
                code: 'T-BILL-91D-2024',
                type: client_1.SecurityType.TREASURY_BILL,
                issueDate: new Date(),
                maturityDate: new Date(Date.now() + 91 * 24 * 60 * 60 * 1000),
                faceValue: 100,
                minDenomination: 100,
            },
            {
                name: '182-Day Treasury Bill',
                code: 'T-BILL-182D-2024',
                type: client_1.SecurityType.TREASURY_BILL,
                issueDate: new Date(),
                maturityDate: new Date(Date.now() + 182 * 24 * 60 * 60 * 1000),
                faceValue: 100,
                minDenomination: 100,
            },
            {
                name: '364-Day Treasury Bill',
                code: 'T-BILL-364D-2024',
                type: client_1.SecurityType.TREASURY_BILL,
                issueDate: new Date(),
                maturityDate: new Date(Date.now() + 364 * 24 * 60 * 60 * 1000),
                faceValue: 100,
                minDenomination: 100,
            },
            {
                name: '2-Year Government Bond',
                code: 'BOND-2Y-2024',
                type: client_1.SecurityType.TREASURY_BOND,
                issueDate: new Date(),
                maturityDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000),
                couponRate: 22.5,
                faceValue: 1000,
                minDenomination: 1000,
            },
            {
                name: '5-Year Government Bond',
                code: 'BOND-5Y-2024',
                type: client_1.SecurityType.TREASURY_BOND,
                issueDate: new Date(),
                maturityDate: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000),
                couponRate: 24.0,
                faceValue: 1000,
                minDenomination: 1000,
            },
        ];
        for (const securityData of sampleSecurities) {
            const existing = await this.prisma.security.findUnique({
                where: { code: securityData.code },
            });
            if (!existing) {
                await this.prisma.security.create({
                    data: securityData,
                });
                this.logger.log(`Created sample security: ${securityData.code}`);
            }
        }
        return { message: 'Sample securities created successfully' };
    }
};
exports.SecuritiesService = SecuritiesService;
exports.SecuritiesService = SecuritiesService = SecuritiesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SecuritiesService);
//# sourceMappingURL=securities.service.js.map