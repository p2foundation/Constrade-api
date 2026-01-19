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
exports.TradingStatsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TradingStatsService = class TradingStatsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getTradingStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [totalTreasuryBillVolume, activeTreasuryBillAuctions, treasuryBillYield, totalTreasuryBillTrades,] = await Promise.all([
            this.prisma.bid.aggregate({
                _sum: { amount: true },
                where: {
                    createdAt: { gte: today },
                    auction: {
                        security: {
                            type: 'TREASURY_BILL',
                        },
                    },
                },
            }).then(result => result._sum.amount || 0),
            this.prisma.auction.count({
                where: {
                    status: 'OPEN',
                    auctionDate: { gte: today },
                    security: {
                        type: 'TREASURY_BILL',
                    },
                },
            }),
            this.prisma.auction.findFirst({
                where: {
                    status: 'CLOSED',
                    security: {
                        type: 'TREASURY_BILL',
                    },
                },
                orderBy: {
                    auctionDate: 'desc',
                },
                select: {
                    cutoffYield: true,
                },
            }).then(auction => auction?.cutoffYield || 0),
            this.prisma.trade.count({
                where: {
                    createdAt: { gte: today },
                    security: {
                        type: 'TREASURY_BILL',
                    },
                },
            }),
        ]);
        const [totalGovernmentBondVolume, activeGovernmentBondAuctions, governmentBondYield, totalGovernmentBondTrades,] = await Promise.all([
            this.prisma.bid.aggregate({
                _sum: { amount: true },
                where: {
                    createdAt: { gte: today },
                    auction: {
                        security: {
                            type: 'TREASURY_BOND',
                        },
                    },
                },
            }).then(result => result._sum.amount || 0),
            this.prisma.auction.count({
                where: {
                    status: 'OPEN',
                    auctionDate: { gte: today },
                    security: {
                        type: 'TREASURY_BOND',
                    },
                },
            }),
            this.prisma.auction.findFirst({
                where: {
                    status: 'CLOSED',
                    security: {
                        type: 'TREASURY_BOND',
                    },
                },
                orderBy: {
                    auctionDate: 'desc',
                },
                select: {
                    cutoffYield: true,
                },
            }).then(auction => auction?.cutoffYield || 0),
            this.prisma.trade.count({
                where: {
                    createdAt: { gte: today },
                    security: {
                        type: 'TREASURY_BOND',
                    },
                },
            }),
        ]);
        const [activeRepoPositions, totalRepoExposure, averageRepoRate, totalCollateralValue,] = await Promise.all([
            this.prisma.repoAgreement.count({
                where: {
                    status: 'ACTIVE',
                },
            }),
            this.prisma.repoAgreement.aggregate({
                _sum: { principalAmount: true },
                where: {
                    status: 'ACTIVE',
                },
            }).then(result => result._sum.principalAmount || 0),
            this.prisma.repoAgreement.aggregate({
                _avg: { repoRate: true },
                where: {
                    status: 'ACTIVE',
                },
            }).then(result => result._avg.repoRate || 0),
            this.prisma.repoCollateral.aggregate({
                _sum: { marketValue: true },
                where: {
                    repoAgreement: {
                        status: 'ACTIVE',
                    },
                },
            }).then(result => result._sum.marketValue || 0),
        ]);
        const [activeBondIssues, totalBondVolume, averageBondYield, tradingBondIssues,] = await Promise.all([
            this.prisma.corporateBondIssue.count({
                where: {
                    status: 'BOOKBUILDING',
                },
            }),
            this.prisma.corporateBondIssue.aggregate({
                _sum: { issueSize: true },
                where: {
                    status: {
                        in: ['BOOKBUILDING', 'PRICED', 'ALLOCATED', 'LISTED', 'TRADING'],
                    },
                },
            }).then(result => result._sum.issueSize || 0),
            this.prisma.corporateBondIssue.aggregate({
                _avg: { couponRate: true },
                where: {
                    couponRate: { not: null },
                    status: {
                        in: ['BOOKBUILDING', 'PRICED', 'ALLOCATED', 'LISTED', 'TRADING'],
                    },
                },
            }).then(result => result._avg.couponRate || 0),
            this.prisma.corporateBondIssue.count({
                where: {
                    status: 'TRADING',
                },
            }),
        ]);
        const totalTrades = totalTreasuryBillTrades + totalGovernmentBondTrades;
        const totalValue = totalTreasuryBillVolume + totalGovernmentBondVolume + totalRepoExposure;
        const marketParticipants = await this.prisma.user.count({
            where: {
                status: 'ACTIVE',
                OR: [
                    { role: 'PRIMARY_DEALER' },
                    { role: 'INSTITUTION' },
                ],
            },
        });
        return {
            totalTreasuryBillVolume,
            activeTreasuryBillAuctions,
            treasuryBillYield,
            totalGovernmentBondVolume,
            activeGovernmentBondAuctions,
            governmentBondYield,
            activeRepoPositions,
            totalRepoExposure,
            averageRepoRate,
            activeBondIssues,
            totalBondVolume,
            averageBondYield,
            totalTrades,
            totalValue,
            marketParticipants,
        };
    }
    async getTreasuryBills(options) {
        const { status, search, page, limit } = options;
        const skip = (page - 1) * limit;
        const where = {
            security: {
                type: 'TREASURY_BILL',
            },
        };
        if (status && status !== 'ALL') {
            where.status = status;
        }
        if (search) {
            where.OR = [
                {
                    security: {
                        code: { contains: search, mode: 'insensitive' },
                    },
                },
                {
                    security: {
                        name: { contains: search, mode: 'insensitive' },
                    },
                },
            ];
        }
        const [auctions, total] = await Promise.all([
            this.prisma.auction.findMany({
                where,
                skip,
                take: limit,
                include: {
                    security: {
                        select: {
                            code: true,
                            name: true,
                        },
                    },
                    _count: {
                        select: { bids: true },
                    },
                },
                orderBy: {
                    auctionDate: 'desc',
                },
            }),
            this.prisma.auction.count({ where }),
        ]);
        return {
            auctions: auctions.map(auction => ({
                id: auction.id,
                securityCode: auction.security.code,
                securityName: auction.security.name,
                auctionDate: auction.auctionDate,
                settlementDate: auction.settlementDate,
                status: auction.status,
                totalBids: auction._count.bids,
                totalAmount: auction.totalAmount,
                minBidAmount: auction.minBidAmount,
                maxBidAmount: auction.maxBidAmount,
                cutoffYield: auction.cutoffYield,
                weightedAvgYield: auction.weightedAvgYield,
                coverRatio: auction.totalBids > 0 ? (auction.totalAmount / (auction.minBidAmount * auction.totalBids)) : 0,
            })),
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }
    async getGovernmentBonds(options) {
        const { status, search, page, limit } = options;
        const skip = (page - 1) * limit;
        const where = {
            security: {
                type: 'TREASURY_BOND',
            },
        };
        if (status && status !== 'ALL') {
            where.status = status;
        }
        if (search) {
            where.OR = [
                {
                    security: {
                        code: { contains: search, mode: 'insensitive' },
                    },
                },
                {
                    security: {
                        name: { contains: search, mode: 'insensitive' },
                    },
                },
            ];
        }
        const [auctions, total] = await Promise.all([
            this.prisma.auction.findMany({
                where,
                skip,
                take: limit,
                include: {
                    security: {
                        select: {
                            code: true,
                            name: true,
                        },
                    },
                    _count: {
                        select: { bids: true },
                    },
                },
                orderBy: {
                    auctionDate: 'desc',
                },
            }),
            this.prisma.auction.count({ where }),
        ]);
        return {
            auctions: auctions.map(auction => ({
                id: auction.id,
                securityCode: auction.security.code,
                securityName: auction.security.name,
                auctionDate: auction.auctionDate,
                settlementDate: auction.settlementDate,
                status: auction.status,
                totalBids: auction._count.bids,
                totalAmount: auction.totalAmount,
                minBidAmount: auction.minBidAmount,
                maxBidAmount: auction.maxBidAmount,
                cutoffYield: auction.cutoffYield,
                weightedAvgYield: auction.weightedAvgYield,
                coverRatio: auction.totalBids > 0 ? (auction.totalAmount / (auction.minBidAmount * auction.totalBids)) : 0,
            })),
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }
    async getRepoAgreements(options) {
        const { status, search, page, limit } = options;
        const skip = (page - 1) * limit;
        const where = {};
        if (status && status !== 'ALL') {
            where.status = status;
        }
        if (search) {
            where.OR = [
                {
                    agreementNumber: { contains: search, mode: 'insensitive' },
                },
                {
                    security: {
                        code: { contains: search, mode: 'insensitive' },
                    },
                },
                {
                    borrower: {
                        firstName: { contains: search, mode: 'insensitive' },
                    },
                },
                {
                    borrower: {
                        lastName: { contains: search, mode: 'insensitive' },
                    },
                },
                {
                    lender: {
                        firstName: { contains: search, mode: 'insensitive' },
                    },
                },
                {
                    lender: {
                        lastName: { contains: search, mode: 'insensitive' },
                    },
                },
            ];
        }
        const [repoAgreements, total] = await Promise.all([
            this.prisma.repoAgreement.findMany({
                where,
                skip,
                take: limit,
                include: {
                    security: {
                        select: {
                            code: true,
                        },
                    },
                    borrower: {
                        select: {
                            firstName: true,
                            lastName: true,
                        },
                    },
                    lender: {
                        select: {
                            firstName: true,
                            lastName: true,
                        },
                    },
                    _count: {
                        select: { repoCollaterals: true },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            this.prisma.repoAgreement.count({ where }),
        ]);
        return {
            repoAgreements: repoAgreements.map(repo => ({
                id: repo.id,
                agreementNumber: repo.agreementNumber,
                borrowerName: `${repo.borrower.firstName} ${repo.borrower.lastName}`,
                lenderName: `${repo.lender.firstName} ${repo.lender.lastName}`,
                securityCode: repo.security.code,
                principalAmount: repo.principalAmount,
                repoRate: repo.repoRate,
                haircutPercent: repo.haircutPercent,
                collateralValue: repo.collateralValue,
                startDate: repo.startDate,
                maturityDate: repo.maturityDate,
                term: repo.term,
                status: repo.status,
                accruedInterest: repo.accruedInterest,
            })),
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }
    async getCorporateBondIssues(options) {
        const { status, search, page, limit } = options;
        const skip = (page - 1) * limit;
        const where = {};
        if (status && status !== 'ALL') {
            where.status = status;
        }
        if (search) {
            where.OR = [
                {
                    security: {
                        code: { contains: search, mode: 'insensitive' },
                    },
                },
                {
                    issuerName: { contains: search, mode: 'insensitive' },
                },
                {
                    isinCode: { contains: search, mode: 'insensitive' },
                },
            ];
        }
        const [bondIssues, total] = await Promise.all([
            this.prisma.corporateBondIssue.findMany({
                where,
                skip,
                take: limit,
                include: {
                    security: {
                        select: {
                            code: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            this.prisma.corporateBondIssue.count({ where }),
        ]);
        return {
            bondIssues: bondIssues.map(bond => ({
                id: bond.id,
                securityCode: bond.security.code,
                issuerName: bond.issuerName,
                issuerSector: bond.issuerSector,
                issueSize: bond.issueSize,
                issuePrice: bond.issuePrice,
                couponType: bond.couponType,
                couponRate: bond.couponRate,
                frequency: bond.frequency,
                moodysRating: bond.moodysRating,
                spRating: bond.spRating,
                fitchRating: bond.fitchRating,
                localRating: bond.localRating,
                announcementDate: bond.announcementDate,
                bookbuildingStart: bond.bookbuildingStart,
                bookbuildingEnd: bond.bookbuildingEnd,
                pricingDate: bond.pricingDate,
                allocationDate: bond.allocationDate,
                listingDate: bond.listingDate,
                status: bond.status,
                isinCode: bond.isinCode,
                listingVenue: bond.listingVenue,
                prospectusUrl: bond.prospectusUrl,
            })),
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }
};
exports.TradingStatsService = TradingStatsService;
exports.TradingStatsService = TradingStatsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TradingStatsService);
//# sourceMappingURL=trading-stats.service.js.map