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
var AuctionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuctionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const notification_service_1 = require("../notification/notification.service");
const audit_service_1 = require("../common/services/audit.service");
let AuctionService = AuctionService_1 = class AuctionService {
    prisma;
    notificationService;
    auditService;
    logger = new common_1.Logger(AuctionService_1.name);
    constructor(prisma, notificationService, auditService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }
    async createAuction(createAuctionDto) {
        const { securityId, auctionCode, announcementDate, biddingOpenDate, biddingCloseDate, auctionDate, settlementDate, minBidAmount, maxBidAmount, targetAmount, notes, } = createAuctionDto;
        const security = await this.prisma.security.findUnique({
            where: { id: securityId },
        });
        if (!security) {
            throw new common_1.NotFoundException('Security not found');
        }
        const existingAuction = await this.prisma.auction.findFirst({
            where: {
                securityId,
                auctionDate: new Date(auctionDate),
            },
        });
        if (existingAuction) {
            throw new common_1.BadRequestException('Auction already exists for this security and date');
        }
        const auction = await this.prisma.auction.create({
            data: {
                securityId,
                auctionCode: auctionCode || null,
                announcementDate: announcementDate ? new Date(announcementDate) : null,
                biddingOpenDate: biddingOpenDate ? new Date(biddingOpenDate) : null,
                biddingCloseDate: biddingCloseDate ? new Date(biddingCloseDate) : null,
                auctionDate: new Date(auctionDate),
                settlementDate: new Date(settlementDate),
                targetAmount: targetAmount || 0,
                minBidAmount,
                maxBidAmount,
                status: client_1.AuctionStatus.UPCOMING,
                notes: notes || null,
            },
            include: {
                security: true,
            },
        });
        this.logger.log(`Created auction ${auction.id} for security ${security.code}`);
        return auction;
    }
    async getAllAuctions() {
        return this.prisma.auction.findMany({
            include: {
                security: true,
                bids: {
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
                },
            },
            orderBy: {
                auctionDate: 'desc',
            },
        });
    }
    async getAuctionById(id) {
        const auction = await this.prisma.auction.findUnique({
            where: { id },
            include: {
                security: true,
                bids: {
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
                },
            },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
        return auction;
    }
    async updateAuction(id, updateAuctionDto) {
        const auction = await this.prisma.auction.findUnique({
            where: { id },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
        if (auction.status === client_1.AuctionStatus.SETTLED) {
            throw new common_1.BadRequestException('Cannot update settled auction');
        }
        const updatedAuction = await this.prisma.auction.update({
            where: { id },
            data: updateAuctionDto,
            include: {
                security: true,
            },
        });
        this.logger.log(`Updated auction ${id}`);
        return updatedAuction;
    }
    async openAuction(id) {
        const auction = await this.prisma.auction.findUnique({
            where: { id },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
        if (auction.status !== client_1.AuctionStatus.UPCOMING) {
            throw new common_1.BadRequestException('Only upcoming auctions can be opened');
        }
        const updatedAuction = await this.prisma.auction.update({
            where: { id },
            data: {
                status: client_1.AuctionStatus.OPEN,
            },
            include: {
                security: true,
            },
        });
        await this.notificationService.sendAuctionOpenedNotification(auction);
        this.logger.log(`Opened auction ${id} for bidding`);
        return updatedAuction;
    }
    async closeAuction(id) {
        const auction = await this.prisma.auction.findUnique({
            where: { id },
            include: {
                bids: true,
            },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
        if (auction.status !== client_1.AuctionStatus.OPEN) {
            throw new common_1.BadRequestException('Only open auctions can be closed');
        }
        const updatedAuction = await this.prisma.auction.update({
            where: { id },
            data: {
                status: client_1.AuctionStatus.CLOSED,
                totalBids: auction.bids.length,
                totalAmount: auction.bids.reduce((sum, bid) => sum + bid.amount, 0),
            },
            include: {
                security: true,
                bids: true,
            },
        });
        this.logger.log(`Closed auction ${id} with ${auction.bids.length} bids`);
        return updatedAuction;
    }
    async placeBid(userId, createBidDto) {
        const { auctionId, type, amount, yield: bidYield } = createBidDto;
        this.logger.log(`Placing bid | userId=${userId} auctionId=${auctionId} type=${type} amount=${amount} yield=${bidYield ?? 'N/A'}`);
        const auction = await this.prisma.auction.findUnique({
            where: { id: auctionId },
            include: {
                security: true,
                bids: {
                    where: { userId },
                },
            },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
        if (auction.status !== client_1.AuctionStatus.OPEN) {
            throw new common_1.BadRequestException('Auction is not open for bidding');
        }
        const biddingOpen = auction.biddingOpenDate || auction.auctionDate;
        const biddingClose = auction.biddingCloseDate || auction.auctionDate;
        if (biddingOpen && new Date() < new Date(biddingOpen)) {
            throw new common_1.BadRequestException('Auction bidding has not opened yet');
        }
        if (biddingClose && new Date() > new Date(biddingClose)) {
            throw new common_1.BadRequestException('Auction bidding period has ended');
        }
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user || !user.isKycVerified) {
            this.logger.warn(`Bid rejected – user not KYC verified | userId=${userId}`);
            throw new common_1.BadRequestException('User must be KYC verified to place bids');
        }
        if (type === client_1.BidType.COMPETITIVE) {
            const allowedCompetitiveRoles = [
                client_1.UserRole.PRIMARY_DEALER,
                client_1.UserRole.INSTITUTION,
                client_1.UserRole.BOOK_RUNNER,
                client_1.UserRole.CUSTODIAN,
                client_1.UserRole.SUPER_ADMIN,
                client_1.UserRole.ADMIN,
                client_1.UserRole.DEVELOPER,
                client_1.UserRole.ANALYST,
            ];
            if (!allowedCompetitiveRoles.includes(user.role)) {
                this.logger.warn(`Competitive bid blocked for non-PD user | userId=${userId} role=${user.role} auctionId=${auctionId}`);
                throw new common_1.ForbiddenException('Competitive bids are restricted to Primary Dealers and institutional participants. Please submit a non-competitive bid.');
            }
        }
        if (amount < auction.minBidAmount) {
            throw new common_1.BadRequestException(`Bid amount must be at least ₵${auction.minBidAmount}`);
        }
        if (auction.maxBidAmount && amount > auction.maxBidAmount) {
            throw new common_1.BadRequestException(`Bid amount cannot exceed ₵${auction.maxBidAmount}`);
        }
        if (auction.bids.length >= 5) {
            throw new common_1.BadRequestException('Maximum 5 bids allowed per auction');
        }
        if (type === client_1.BidType.COMPETITIVE && !bidYield) {
            throw new common_1.BadRequestException('Yield is required for competitive bids');
        }
        const bid = await this.prisma.bid.create({
            data: {
                userId,
                auctionId,
                type,
                amount,
                yield: bidYield,
                status: 'PENDING',
                csdAccountNumber: user.csdAccountNumber || null,
                fundsEarmarked: false,
                earmarkReference: null,
            },
            include: {
                auction: {
                    include: {
                        security: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        await this.prisma.auction.update({
            where: { id: auctionId },
            data: {
                totalBids: {
                    increment: 1,
                },
                totalAmount: {
                    increment: amount,
                },
            },
        });
        await this.notificationService.sendBidConfirmationNotification(bid);
        this.logger.log(`Bid placed successfully | bidId=${bid.id} userId=${userId} auctionId=${auctionId} type=${type} amount=${amount}`);
        return bid;
    }
    async getUserBids(userId) {
        return this.prisma.bid.findMany({
            where: { userId },
            include: {
                auction: {
                    include: {
                        security: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async getUserSettlements(userId) {
        const allotments = await this.prisma.allotment.findMany({
            where: {
                bid: {
                    userId,
                },
                status: {
                    in: ['PENDING', 'ALLOCATED'],
                },
            },
            include: {
                bid: {
                    include: {
                        auction: {
                            include: {
                                security: true,
                            },
                        },
                    },
                },
                settlementInstruction: true,
            },
            orderBy: {
                settlementDate: 'asc',
            },
        });
        return allotments.map((allotment) => ({
            id: allotment.id,
            auction: {
                id: allotment.bid.auction.id,
                auctionId: allotment.bid.auction.auctionCode || allotment.bid.auction.id,
                security: {
                    name: allotment.bid.auction.security.name,
                    code: allotment.bid.auction.security.code,
                },
                settlementDate: allotment.settlementDate.toISOString(),
            },
            allocatedAmount: allotment.allocatedAmount,
            allocatedYield: allotment.clearingYield,
            allocationRatio: allotment.bid.amount > 0
                ? (allotment.allocatedAmount / allotment.bid.amount) * 100
                : 0,
            settlementAmount: allotment.allocatedAmount,
            status: allotment.status === 'PENDING'
                ? 'SETTLEMENT_PENDING'
                : allotment.status === 'ALLOCATED'
                    ? 'ALLOCATED'
                    : 'SETTLED',
            paymentStatus: allotment.bid.status,
            fundsEarmarked: allotment.bid.fundsEarmarked,
            paymentReference: allotment.bid.earmarkReference,
            settlementInstructionStatus: allotment.settlementInstruction?.status || null,
            contractId: allotment.contractId || null,
        }));
    }
    async cancelBid(userId, bidId) {
        const bid = await this.prisma.bid.findUnique({
            where: { id: bidId },
            include: {
                auction: true,
            },
        });
        if (!bid) {
            throw new common_1.NotFoundException('Bid not found');
        }
        if (bid.userId !== userId) {
            throw new common_1.BadRequestException('You can only cancel your own bids');
        }
        if (bid.status !== 'PENDING') {
            throw new common_1.BadRequestException('Only pending bids can be cancelled');
        }
        if (bid.auction.status !== client_1.AuctionStatus.OPEN) {
            throw new common_1.BadRequestException('Cannot cancel bid for closed auction');
        }
        await this.prisma.bid.delete({
            where: { id: bidId },
        });
        await this.prisma.auction.update({
            where: { id: bid.auctionId },
            data: {
                totalBids: {
                    decrement: 1,
                },
                totalAmount: {
                    decrement: bid.amount,
                },
            },
        });
        this.logger.log(`User ${userId} cancelled bid ${bidId}`);
        return { message: 'Bid cancelled successfully' };
    }
    async processAuctionResults(auctionId, results) {
        const auction = await this.prisma.auction.findUnique({
            where: { id: auctionId },
            include: {
                bids: {
                    include: {
                        user: true,
                    },
                },
                security: true,
            },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
        if (auction.status !== client_1.AuctionStatus.CLOSED) {
            throw new common_1.BadRequestException('Auction must be closed before processing results');
        }
        const competitiveBids = auction.bids
            .filter(bid => bid.type === client_1.BidType.COMPETITIVE)
            .sort((a, b) => (a.yield || 0) - (b.yield || 0));
        const nonCompetitiveBids = auction.bids.filter(bid => bid.type === client_1.BidType.NON_COMPETITIVE);
        const { cutoffYield, weightedAvgYield } = results;
        for (const bid of competitiveBids) {
            const isWinning = (bid.yield || 0) <= (cutoffYield || 0);
            const allocatedAmount = isWinning ? bid.amount : 0;
            const allocatedYield = isWinning ? (bid.yield || 0) : null;
            await this.prisma.bid.update({
                where: { id: bid.id },
                data: {
                    isWinning,
                    allocatedAmount,
                    allocatedYield,
                    status: isWinning ? 'ALLOCATED' : 'REJECTED',
                },
            });
            if (isWinning) {
                await this.notificationService.sendBidWonNotification(bid, allocatedAmount, allocatedYield);
                await this.auditService.logBidOperation(bid.userId, audit_service_1.AuditAction.BID_ALLOCATE, bid.id, {
                    auctionId,
                    amount: allocatedAmount,
                    type: bid.type.toString(),
                    status: 'ALLOCATED',
                    metadata: {
                        allocatedYield,
                        cutoffYield: results.cutoffYield,
                    },
                });
            }
            else {
                await this.notificationService.sendBidLostNotification(bid);
                await this.auditService.logBidOperation(bid.userId, audit_service_1.AuditAction.BID_REJECT, bid.id, {
                    auctionId,
                    amount: bid.amount,
                    type: bid.type.toString(),
                    status: 'REJECTED',
                    metadata: {
                        cutoffYield: results.cutoffYield,
                        reason: 'Bid yield above cutoff',
                    },
                });
            }
        }
        for (const bid of nonCompetitiveBids) {
            const allocatedAmount = bid.amount;
            const allocatedYield = weightedAvgYield;
            await this.prisma.bid.update({
                where: { id: bid.id },
                data: {
                    isWinning: true,
                    allocatedAmount,
                    allocatedYield,
                    status: 'ALLOCATED',
                },
            });
            await this.notificationService.sendBidWonNotification(bid, allocatedAmount, allocatedYield);
        }
        await this.prisma.auction.update({
            where: { id: auctionId },
            data: {
                status: client_1.AuctionStatus.SETTLED,
                cutoffYield,
                weightedAvgYield,
            },
        });
        this.logger.log(`Processed results for auction ${auctionId}`);
        return { message: 'Auction results processed successfully' };
    }
    async getUpcomingAuctions() {
        return this.prisma.auction.findMany({
            where: {
                status: client_1.AuctionStatus.UPCOMING,
                auctionDate: {
                    gte: new Date(),
                },
            },
            include: {
                security: true,
            },
            orderBy: {
                auctionDate: 'asc',
            },
        });
    }
    async getOpenAuctions() {
        return this.prisma.auction.findMany({
            where: {
                status: client_1.AuctionStatus.OPEN,
                auctionDate: {
                    gte: new Date(),
                },
            },
            include: {
                security: true,
                bids: {
                    select: {
                        id: true,
                        amount: true,
                        type: true,
                        status: true,
                    },
                },
            },
            orderBy: {
                auctionDate: 'asc',
            },
        });
    }
};
exports.AuctionService = AuctionService;
exports.AuctionService = AuctionService = AuctionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService,
        audit_service_1.AuditService])
], AuctionService);
//# sourceMappingURL=auction.service.js.map