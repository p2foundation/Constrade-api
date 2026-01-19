import { Injectable, NotFoundException, BadRequestException, Logger, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { CreateBidDto } from './dto/create-bid.dto';
import { UpdateAuctionDto } from './dto/update-auction.dto';
import { AuctionStatus, BidType, UserRole } from '@prisma/client';
import { NotificationService } from '../notification/notification.service';
import { AuditService, AuditAction } from '../common/services/audit.service';

@Injectable()
export class AuctionService {
  private readonly logger = new Logger(AuctionService.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private auditService: AuditService,
  ) {}

  async createAuction(createAuctionDto: CreateAuctionDto) {
    const {
      securityId,
      auctionCode,
      announcementDate,
      biddingOpenDate,
      biddingCloseDate,
      auctionDate,
      settlementDate,
      minBidAmount,
      maxBidAmount,
      targetAmount,
      notes,
    } = createAuctionDto;

    // Validate security exists
    const security = await this.prisma.security.findUnique({
      where: { id: securityId },
    });

    if (!security) {
      throw new NotFoundException('Security not found');
    }

    // Check if auction already exists for this security and date
    const existingAuction = await this.prisma.auction.findFirst({
      where: {
        securityId,
        auctionDate: new Date(auctionDate),
      },
    });

    if (existingAuction) {
      throw new BadRequestException('Auction already exists for this security and date');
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
        status: AuctionStatus.UPCOMING,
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

  async getAuctionById(id: string) {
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
      throw new NotFoundException('Auction not found');
    }

    return auction;
  }

  async updateAuction(id: string, updateAuctionDto: UpdateAuctionDto) {
    const auction = await this.prisma.auction.findUnique({
      where: { id },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    // Don't allow updates if auction is already settled
    if (auction.status === AuctionStatus.SETTLED) {
      throw new BadRequestException('Cannot update settled auction');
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

  async openAuction(id: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== AuctionStatus.UPCOMING) {
      throw new BadRequestException('Only upcoming auctions can be opened');
    }

    const updatedAuction = await this.prisma.auction.update({
      where: { id },
      data: {
        status: AuctionStatus.OPEN,
      },
      include: {
        security: true,
      },
    });

    // Send notifications to all verified users
    await this.notificationService.sendAuctionOpenedNotification(auction);

    this.logger.log(`Opened auction ${id} for bidding`);
    return updatedAuction;
  }

  async closeAuction(id: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id },
      include: {
        bids: true,
      },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== AuctionStatus.OPEN) {
      throw new BadRequestException('Only open auctions can be closed');
    }

    const updatedAuction = await this.prisma.auction.update({
      where: { id },
      data: {
        status: AuctionStatus.CLOSED,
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

  async placeBid(userId: string, createBidDto: CreateBidDto) {
    const { auctionId, type, amount, yield: bidYield } = createBidDto;

    this.logger.log(
      `Placing bid | userId=${userId} auctionId=${auctionId} type=${type} amount=${amount} yield=${bidYield ?? 'N/A'}`,
    );

    // Validate auction exists and is open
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
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== AuctionStatus.OPEN) {
      throw new BadRequestException('Auction is not open for bidding');
    }

    // Check bidding window (prefer explicit bidding dates if available)
    const biddingOpen = auction.biddingOpenDate || auction.auctionDate;
    const biddingClose = auction.biddingCloseDate || auction.auctionDate;

    if (biddingOpen && new Date() < new Date(biddingOpen)) {
      throw new BadRequestException('Auction bidding has not opened yet');
    }

    if (biddingClose && new Date() > new Date(biddingClose)) {
      throw new BadRequestException('Auction bidding period has ended');
    }

    // Validate user is KYC verified
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isKycVerified) {
      this.logger.warn(`Bid rejected – user not KYC verified | userId=${userId}`);
      throw new BadRequestException('User must be KYC verified to place bids');
    }

    // Enforce role-based bid type rules:
    // - Retail users (USER) are limited to NON_COMPETITIVE bids
    // - Institutional / PD roles can place both COMPETITIVE and NON_COMPETITIVE bids
    if (type === BidType.COMPETITIVE) {
      const allowedCompetitiveRoles: UserRole[] = [
        UserRole.PRIMARY_DEALER,
        UserRole.INSTITUTION,
        UserRole.BOOK_RUNNER,
        UserRole.CUSTODIAN,
        UserRole.SUPER_ADMIN,
        UserRole.ADMIN,
        UserRole.DEVELOPER,
        UserRole.ANALYST,
      ];

      if (!allowedCompetitiveRoles.includes(user.role)) {
        this.logger.warn(
          `Competitive bid blocked for non-PD user | userId=${userId} role=${user.role} auctionId=${auctionId}`,
        );
        throw new ForbiddenException(
          'Competitive bids are restricted to Primary Dealers and institutional participants. Please submit a non-competitive bid.',
        );
      }
    }

    // Validate bid amount
    if (amount < auction.minBidAmount) {
      throw new BadRequestException(`Bid amount must be at least ₵${auction.minBidAmount}`);
    }

    if (auction.maxBidAmount && amount > auction.maxBidAmount) {
      throw new BadRequestException(`Bid amount cannot exceed ₵${auction.maxBidAmount}`);
    }

    // Check user's existing bids (max 5 per auction)
    if (auction.bids.length >= 5) {
      throw new BadRequestException('Maximum 5 bids allowed per auction');
    }

    // For competitive bids, validate yield
    if (type === BidType.COMPETITIVE && !bidYield) {
      throw new BadRequestException('Yield is required for competitive bids');
    }

    // Create the bid
    const bid = await this.prisma.bid.create({
      data: {
        userId,
        auctionId,
        type,
        amount,
        yield: bidYield,
        status: 'PENDING',
        // BoG Compliance fields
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

    // Update auction totals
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

    // Send bid confirmation notification
    await this.notificationService.sendBidConfirmationNotification(bid);

    this.logger.log(
      `Bid placed successfully | bidId=${bid.id} userId=${userId} auctionId=${auctionId} type=${type} amount=${amount}`,
    );
    return bid;
  }

  async getUserBids(userId: string) {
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

  async getUserSettlements(userId: string) {
    // Get all allotments for user's allocated bids that are pending settlement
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

    // Transform to settlement format
    return allotments.map((allotment) => ({
      id: allotment.id,
      auction: {
        id: allotment.bid.auction.id,
        auctionId: (allotment.bid.auction as any).auctionCode || allotment.bid.auction.id,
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
      settlementAmount: allotment.allocatedAmount, // Settlement amount equals allocated amount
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

  async cancelBid(userId: string, bidId: string) {
    const bid = await this.prisma.bid.findUnique({
      where: { id: bidId },
      include: {
        auction: true,
      },
    });

    if (!bid) {
      throw new NotFoundException('Bid not found');
    }

    if (bid.userId !== userId) {
      throw new BadRequestException('You can only cancel your own bids');
    }

    if (bid.status !== 'PENDING') {
      throw new BadRequestException('Only pending bids can be cancelled');
    }

    if (bid.auction.status !== AuctionStatus.OPEN) {
      throw new BadRequestException('Cannot cancel bid for closed auction');
    }

    // Delete the bid
    await this.prisma.bid.delete({
      where: { id: bidId },
    });

    // Update auction totals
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

  async processAuctionResults(auctionId: string, results: any) {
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
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== AuctionStatus.CLOSED) {
      throw new BadRequestException('Auction must be closed before processing results');
    }

    // Process competitive bids first (Dutch auction style)
    const competitiveBids = auction.bids
      .filter(bid => bid.type === BidType.COMPETITIVE)
      .sort((a, b) => (a.yield || 0) - (b.yield || 0)); // Lower yield first

    // Process non-competitive bids
    const nonCompetitiveBids = auction.bids.filter(bid => bid.type === BidType.NON_COMPETITIVE);

    // Apply auction results (this would typically come from Bank of Ghana)
    const { cutoffYield, weightedAvgYield } = results;

    // Update bids with allocation results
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

      // Send notification to user
      if (isWinning) {
        await this.notificationService.sendBidWonNotification(bid, allocatedAmount, allocatedYield);
        // Audit log allocation
        await this.auditService.logBidOperation(bid.userId, AuditAction.BID_ALLOCATE, bid.id, {
          auctionId,
          amount: allocatedAmount,
          type: bid.type.toString(),
          status: 'ALLOCATED',
          metadata: {
            allocatedYield,
            cutoffYield: results.cutoffYield,
          },
        });
      } else {
        await this.notificationService.sendBidLostNotification(bid);
        // Audit log rejection
        await this.auditService.logBidOperation(bid.userId, AuditAction.BID_REJECT, bid.id, {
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

    // Process non-competitive bids (guaranteed allocation up to limit)
    for (const bid of nonCompetitiveBids) {
      const allocatedAmount = bid.amount; // Full allocation for non-competitive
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

    // Update auction status
    await this.prisma.auction.update({
      where: { id: auctionId },
      data: {
        status: AuctionStatus.SETTLED,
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
        status: AuctionStatus.UPCOMING,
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
        status: AuctionStatus.OPEN,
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
}
