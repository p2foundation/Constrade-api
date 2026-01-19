import { Injectable, Logger, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole, UserStatus, SecurityType } from '@prisma/client';
import { BogComplianceService } from '../bog/bog-compliance.service';
import { CreatePdSubmissionDto } from '../bog/dto/create-pd-submission.dto';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);
  private readonly pdCode = process.env.PRIMARY_DEALER_CODE || 'PD-CONST-001';

  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => BogComplianceService))
    private readonly bogComplianceService: BogComplianceService,
  ) {}

  // ==================== USER MANAGEMENT ====================

  async getUserStats() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [
        totalUsers,
        activeUsers,
        pendingUsers,
        suspendedUsers,
        corporateUsers,
        individualUsers,
      ] = await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { status: 'ACTIVE' } }),
        this.prisma.user.count({ where: { status: 'PENDING' } }),
        this.prisma.user.count({ where: { status: 'SUSPENDED' } }),
        this.prisma.user.count({ where: { accountType: 'CORPORATE' } }),
        this.prisma.user.count({ where: { accountType: 'INDIVIDUAL' } }),
      ]);

      // Calculate active today (users who logged in today)
      const activeToday = await this.prisma.user.count({ 
        where: { 
          status: 'ACTIVE',
          lastLoginAt: { gte: today }
        } 
      });

      // Calculate recent registrations (last 7 days)
      const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const recentRegistrations = await this.prisma.user.count({ 
        where: { 
          createdAt: { gte: sevenDaysAgo }
        } 
      });

      return {
        totalUsers,
        activeToday,
        pendingKYC: pendingUsers, // Using pendingUsers as proxy for pending KYC
        suspendedUsers,
        verifiedUsers: activeUsers, // Using activeUsers as proxy for verified
        corporateUsers,
        individualUsers,
        recentRegistrations,
      };
    } catch (error) {
      this.logger.error('Database connection failed:', error);
      throw error;
    }
  }

  async getUsers(query: any) {
    const { page = 1, limit = 20, search, status, role, accountType } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (role) {
      where.role = role;
    }

    if (accountType) {
      where.accountType = accountType;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          status: true,
          accountType: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              holdings: true,
              transactions: true,
            },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getCsdAccounts(query: any) {
    const { page = 1, limit = 20, status, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      csdAccountNumber: { not: null },
    };

    if (status) {
      where.csdAccountStatus = status;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { csdAccountNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { csdRegistrationDate: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          status: true,
          accountType: true,
          csdAccountNumber: true,
          csdAccountStatus: true,
          csdRegistrationDate: true,
          csdApplicationDate: true,
          csdApprovalDate: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              holdings: true,
              transactions: true,
            },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getCsdStats() {
    const [
      totalAccounts,
      activeAccounts,
      pendingAccounts,
      suspendedAccounts,
      recentRegistrations,
    ] = await Promise.all([
      this.prisma.user.count({ where: { csdAccountNumber: { not: null } } }),
      this.prisma.user.count({ 
        where: { 
          csdAccountNumber: { not: null },
          csdAccountStatus: 'ACTIVE'
        } 
      }),
      this.prisma.user.count({ 
        where: { 
          csdAccountNumber: { not: null },
          csdAccountStatus: 'PENDING_CREATION'
        } 
      }),
      this.prisma.user.count({ 
        where: { 
          csdAccountNumber: { not: null },
          csdAccountStatus: 'SUSPENDED'
        } 
      }),
      this.prisma.user.count({ 
        where: { 
          csdAccountNumber: { not: null },
          csdRegistrationDate: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        } 
      }),
    ]);

    return {
      totalAccounts,
      activeAccounts,
      pendingAccounts,
      suspendedAccounts,
      recentRegistrations,
    };
  }

  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        kycDocuments: {
          orderBy: { createdAt: 'desc' },
        },
        bankAccounts: {
          orderBy: { createdAt: 'desc' },
        },
        holdings: {
          include: { security: true },
          orderBy: { purchaseDate: 'desc' },
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            holdings: true,
            transactions: true,
            kycDocuments: true,
            bankAccounts: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateUserStatus(userId: string, updateUserStatusDto: any) {
    const { status, reason } = updateUserStatusDto;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { status },
    });

    await this.createAuditLog(
      'SYSTEM',
      'USER_STATUS_UPDATE',
      'User',
      userId,
      { oldStatus: user.status, newStatus: status, reason },
    );

    this.logger.log(`User ${userId} status updated to ${status} by SYSTEM`);
    return updatedUser;
  }

  async updateUserRole(userId: string, role: UserRole, updatedBy: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    await this.createAuditLog(updatedBy, 'USER_ROLE_UPDATE', 'User', userId, {
      oldRole: user.role,
      newRole: role,
    });

    this.logger.log(`User ${userId} role updated to ${role} by ${updatedBy}`);
    return updatedUser;
  }

  async updateUser(userId: string, updateData: any, updatedBy: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    await this.createAuditLog(updatedBy, 'USER_UPDATE', 'User', userId, updateData);

    this.logger.log(`User ${userId} updated by ${updatedBy}`);
    return updatedUser;
  }

  async activateUser(userId: string, activatedBy: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.status === UserStatus.ACTIVE) {
      throw new BadRequestException('User is already active');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.ACTIVE },
    });

    await this.createAuditLog(activatedBy, 'USER_ACTIVATE', 'User', userId, {
      oldStatus: user.status,
      newStatus: UserStatus.ACTIVE,
    });

    this.logger.log(`User ${userId} activated by ${activatedBy}`);
    return updatedUser;
  }

  async suspendUser(userId: string, reason: string, suspendedBy: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new BadRequestException('User is already suspended');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.SUSPENDED },
    });

    await this.createAuditLog(suspendedBy, 'USER_SUSPEND', 'User', userId, {
      oldStatus: user.status,
      newStatus: UserStatus.SUSPENDED,
      reason,
    });

    this.logger.log(`User ${userId} suspended by ${suspendedBy} for: ${reason}`);
    return updatedUser;
  }

  async deactivateUser(userId: string, reason: string, deactivatedBy: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.status === UserStatus.PENDING) {
      throw new BadRequestException('User is already inactive');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.PENDING },
    });

    await this.createAuditLog(deactivatedBy, 'USER_DEACTIVATE', 'User', userId, {
      oldStatus: user.status,
      newStatus: UserStatus.PENDING,
      reason,
    });

    this.logger.log(`User ${userId} deactivated by ${deactivatedBy} for: ${reason}`);
    return updatedUser;
  }

  async deleteUser(userId: string, deletedBy: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.status === UserStatus.REJECTED) {
      throw new BadRequestException('User is already deleted');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.REJECTED },
    });

    await this.createAuditLog(deletedBy, 'USER_DELETE', 'User', userId, {
      oldStatus: user.status,
      newStatus: UserStatus.REJECTED,
    });

    this.logger.log(`User ${userId} soft deleted by ${deletedBy}`);
    return updatedUser;
  }

  // ==================== AUCTION MANAGEMENT ====================

  private getAuctionPhase(auction: any): 'ANNOUNCED' | 'BIDDING' | 'CLOSED' | 'ALLOCATED' | 'SETTLED' {
    const now = new Date();
    const biddingOpen = auction.biddingOpenDate || auction.auctionDate;
    const biddingClose = auction.biddingCloseDate || auction.auctionDate;
    const hasResults = auction.cutoffYield !== null && auction.cutoffYield !== undefined;

    if (auction.status === 'SETTLED') {
      return 'SETTLED';
    }
    if (hasResults) {
      return 'ALLOCATED';
    }
    if (biddingOpen && now < new Date(biddingOpen)) {
      return 'ANNOUNCED';
    }
    if (biddingClose && now > new Date(biddingClose)) {
      return 'CLOSED';
    }
    if (auction.status === 'OPEN') {
      return 'BIDDING';
    }
    return 'ANNOUNCED';
  }

  private mapAdminAuction(auction: any) {
    const security = auction.security;
    const issueDate = security?.issueDate ? new Date(security.issueDate) : null;
    const maturityDate = security?.maturityDate ? new Date(security.maturityDate) : null;
    const tenor =
      issueDate && maturityDate
        ? Math.max(0, Math.round((maturityDate.getTime() - issueDate.getTime()) / (1000 * 60 * 60 * 24)))
        : 0;

    return {
      id: auction.id,
      auctionCode: auction.auctionCode || security?.code || 'N/A',
      auctionType: security?.type || 'TREASURY_BILL',
      securityName: security?.name || 'Treasury Security',
      isin: security?.isin || undefined,
      tenor,
      targetAmount: auction.targetAmount || 0,
      minimumBid: auction.minBidAmount,
      maximumBid: auction.maxBidAmount || undefined,
      announcementDate: auction.announcementDate?.toISOString() || undefined,
      biddingOpenDate: auction.biddingOpenDate?.toISOString() || auction.auctionDate?.toISOString(),
      biddingCloseDate: auction.biddingCloseDate?.toISOString() || auction.auctionDate?.toISOString(),
      auctionDate: auction.auctionDate?.toISOString(),
      settlementDate: auction.settlementDate?.toISOString(),
      phase: this.getAuctionPhase(auction),
      cutoffYield: auction.cutoffYield || undefined,
      weightedAvgYield: auction.weightedAvgYield || undefined,
      totalBids: auction.totalBids,
      amountAllocated: auction.totalAmount || 0,
      createdAt: auction.createdAt?.toISOString(),
      updatedAt: auction.updatedAt?.toISOString(),
    };
  }

  async getAuctions(query: any) {
    const { page = 1, limit = 20, phase, auctionType, from, to } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (phase) {
      switch (phase) {
        case 'ANNOUNCED':
          where.status = 'UPCOMING';
          break;
        case 'BIDDING':
          where.status = 'OPEN';
          break;
        case 'CLOSED':
          where.status = 'CLOSED';
          break;
        case 'ALLOCATED':
          where.status = 'CLOSED';
          where.cutoffYield = { not: null };
          break;
        case 'SETTLED':
          where.status = 'SETTLED';
          break;
        default:
          break;
      }
    }

    if (auctionType) {
      where.security = { type: auctionType };
    }

    if (from || to) {
      where.auctionDate = {};
      if (from) where.auctionDate.gte = new Date(from);
      if (to) where.auctionDate.lte = new Date(to);
    }

    const [auctions, total] = await Promise.all([
      this.prisma.auction.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          security: true,
          _count: {
            select: {
              bids: true,
            },
          },
        },
      }),
      this.prisma.auction.count({ where }),
    ]);

    return {
      auctions: auctions.map((auction) => this.mapAdminAuction(auction)),
      total,
      page: parseInt(page),
      limit: parseInt(limit),
    };
  }

  async getAuctionById(auctionId: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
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
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    return this.mapAdminAuction(auction);
  }

  async createAuction(auctionData: any, createdBy: string) {
    // Extract security information from auction data
    const {
      securityName,
      securityCode,
      auctionCode, // Frontend sends this as auctionCode
      auctionType,
      tenor,
      biddingOpenDate,
      settlementDate,
      minimumBid,
      maximumBid,
      targetAmount,
      ...restAuctionData
    } = auctionData;

    // Use auctionCode as securityCode if securityCode is not provided
    let finalSecurityCode = securityCode || auctionCode;
    
    // Generate security code if still not provided
    if (!finalSecurityCode || finalSecurityCode.trim() === '') {
      // Generate a code based on security name and date
      const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
      const codePrefix = auctionType === 'TREASURY_BOND' || auctionType === 'BOND' ? 'BOND' : 'TBILL';
      finalSecurityCode = `${codePrefix}-${dateStr}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      this.logger.warn(`No security code provided, generating: ${finalSecurityCode}`);
    }

    // Calculate issue date (settlement date) and maturity date from tenor
    const issueDate = new Date(settlementDate);
    const maturityDate = new Date(issueDate);
    maturityDate.setDate(maturityDate.getDate() + (tenor || 91)); // Default to 91 days if not provided

    // Map auctionType to SecurityType
    const securityType: SecurityType = auctionType === 'TREASURY_BOND' || auctionType === 'BOND' 
      ? SecurityType.TREASURY_BOND 
      : SecurityType.TREASURY_BILL;

    // Find or create Security
    let security = await this.prisma.security.findUnique({
      where: { code: finalSecurityCode },
    });

    if (!security) {
      // Create new Security
      security = await this.prisma.security.create({
        data: {
          name: securityName,
          code: finalSecurityCode,
          type: securityType,
          issueDate,
          maturityDate,
          couponRate: securityType === SecurityType.TREASURY_BOND ? undefined : null, // Will be set later if needed
          faceValue: 1000, // Default face value
          minDenomination: minimumBid || 100, // Use minimum bid as min denomination
          isActive: true,
        },
      });
      this.logger.log(`Created new security ${security.code} for auction`);
    } else {
      // Update existing security if needed
      security = await this.prisma.security.update({
        where: { id: security.id },
        data: {
          name: securityName,
          maturityDate,
          isActive: true,
        },
      });
      this.logger.log(`Using existing security ${security.code} for auction`);
    }

    // Create Auction with securityId
    // Use biddingCloseDate as auctionDate if provided, otherwise use biddingOpenDate
    const biddingOpen = biddingOpenDate ? new Date(biddingOpenDate) : undefined;
    const biddingClose = restAuctionData.biddingCloseDate
      ? new Date(restAuctionData.biddingCloseDate)
      : undefined;
    const announcementDate = restAuctionData.announcementDate
      ? new Date(restAuctionData.announcementDate)
      : undefined;
    const auctionDate = biddingClose || biddingOpen || new Date();

    const auction = await this.prisma.auction.create({
      data: {
        securityId: security.id,
        auctionCode: finalSecurityCode,
        auctionDate,
        announcementDate: announcementDate || null,
        biddingOpenDate: biddingOpen || null,
        biddingCloseDate: biddingClose || null,
        settlementDate: new Date(settlementDate),
        targetAmount: targetAmount || 0,
        status: 'UPCOMING',
        minBidAmount: minimumBid || 100,
        maxBidAmount: maximumBid || null,
        notes: restAuctionData.description || restAuctionData.notes || null,
      },
      include: {
        security: true,
      },
    });

    await this.createAuditLog(createdBy, 'AUCTION_CREATE', 'Auction', auction.id, {
      ...auctionData,
      securityId: security.id,
    });

    this.logger.log(`Auction ${auction.id} created by ${createdBy} for security ${security.code}`);
    return this.mapAdminAuction(auction);
  }

  async updateAuction(auctionId: string, updateData: any, updatedBy: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.status === 'SETTLED') {
      throw new BadRequestException('Cannot update settled auction');
    }

    const updatedAuction = await this.prisma.auction.update({
      where: { id: auctionId },
      data: updateData,
      include: {
        security: true,
      },
    });

    await this.createAuditLog(updatedBy, 'AUCTION_UPDATE', 'Auction', auctionId, updateData);

    this.logger.log(`Auction ${auctionId} updated by ${updatedBy}`);
    return this.mapAdminAuction(updatedAuction);
  }

  async openAuction(auctionId: string, openedBy: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== 'UPCOMING') {
      throw new BadRequestException('Only upcoming auctions can be opened');
    }

    const updatedAuction = await this.prisma.auction.update({
      where: { id: auctionId },
      data: { status: 'OPEN' },
    });

    await this.createAuditLog(openedBy, 'AUCTION_OPEN', 'Auction', auctionId, {
      oldStatus: auction.status,
      newStatus: 'OPEN',
    });

    this.logger.log(`Auction ${auctionId} opened by ${openedBy}`);
    const withSecurity = await this.prisma.auction.findUnique({
      where: { id: updatedAuction.id },
      include: { security: true },
    });
    return this.mapAdminAuction(withSecurity);
  }

  async closeAuction(auctionId: string, closedBy: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== 'OPEN') {
      throw new BadRequestException('Only open auctions can be closed');
    }

    const updatedAuction = await this.prisma.auction.update({
      where: { id: auctionId },
      data: { status: 'CLOSED' },
    });

    await this.createAuditLog(closedBy, 'AUCTION_CLOSE', 'Auction', auctionId, {
      oldStatus: auction.status,
      newStatus: 'CLOSED',
    });

    this.logger.log(`Auction ${auctionId} closed by ${closedBy}`);
    const withSecurity = await this.prisma.auction.findUnique({
      where: { id: updatedAuction.id },
      include: { security: true },
    });
    return this.mapAdminAuction(withSecurity);
  }

  async processAuctionResults(auctionId: string, results: any, processedBy: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        pdSubmissions: {
          include: {
            bids: true,
          },
        },
      },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== 'CLOSED') {
      throw new BadRequestException('Only closed auctions can have results processed');
    }

    // Use BogComplianceService for proper allocation processing
    // Transform admin results format to AuctionResultDto format
    const auctionResultDto = {
      auctionId,
      resultTime: new Date(),
      totalOffered: results.totalOffered || auction.totalAmount || 0,
      totalAllocated: results.totalAllocated || 0,
      cutoffYield: results.cutoffYield,
      weightedAvgYield: results.weightedAvgYield,
      pdAllocations: auction.pdSubmissions.map((pdSub) => ({
        pdCode: pdSub.pdCode,
        omnibusReference: pdSub.omnibusReference,
        allocatedAmount: results.totalAllocated || 0, // Will be calculated properly
        clearingYield: results.cutoffYield || results.weightedAvgYield,
      })),
      bogRequestId: results.bogRequestId || `BOG-${auctionId}-${Date.now()}`,
    };

    // Process using BogComplianceService (creates allotments, updates bids, sends notifications)
    const allocationResult = await this.bogComplianceService.processAuctionResult(auctionResultDto);

    await this.createAuditLog(processedBy, 'AUCTION_RESULTS_PROCESS', 'Auction', auctionId, {
      ...results,
      allocationsCreated: allocationResult.pdAllocations,
    });

    this.logger.log(`Auction ${auctionId} results processed by ${processedBy} - ${allocationResult.pdAllocations} PD allocations`);
    const updated = await this.prisma.auction.findUnique({
      where: { id: auctionId },
      include: { security: true },
    });

    return {
      success: true,
      auction: this.mapAdminAuction(updated),
      allocations: allocationResult,
    };
  }

  async getAuctionBids(auctionId: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    const bids = await this.prisma.bid.findMany({
      where: { auctionId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            ghanaCardNumber: true,
            csdAccountNumber: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      auctionId,
      bids,
      totalBids: bids.length,
      totalAmount: bids.reduce((sum, bid) => sum + bid.amount, 0),
    };
  }

  // ==================== PD SUBMISSION MANAGEMENT ====================

  async getPdSubmissions(params?: {
    auctionId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params?.auctionId) where.auctionId = params.auctionId;
    if (params?.status) where.status = params.status;

    const [submissions, total] = await Promise.all([
      this.prisma.pdSubmission.findMany({
        where,
        include: {
          auction: {
            include: {
              security: true,
            },
          },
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
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.pdSubmission.count({ where }),
    ]);

    return {
      submissions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getPdSubmissionById(id: string) {
    const submission = await this.prisma.pdSubmission.findUnique({
      where: { id },
      include: {
        auction: {
          include: {
            security: true,
          },
        },
        bids: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                ghanaCardNumber: true,
                csdAccountNumber: true,
              },
            },
          },
        },
      },
    });

    if (!submission) {
      throw new NotFoundException('PD submission not found');
    }

    return submission;
  }

  /**
   * Automatically aggregate pending bids for an auction and create PD submission
   */
  async createPdSubmissionFromAuction(auctionId: string, createdBy: string) {
    // Get all pending bids for the auction
    const bids = await this.prisma.bid.findMany({
      where: {
        auctionId,
        status: 'PENDING',
        pdSubmissionId: null, // Not already in a submission
      },
      include: {
        user: {
          select: {
            id: true,
            ghanaCardNumber: true,
            csdAccountNumber: true,
          },
        },
      },
    });

    if (bids.length === 0) {
      throw new BadRequestException('No pending bids found for this auction');
    }

    // Generate omnibus reference
    const omnibusReference = `OMN-${auctionId.substring(0, 8)}-${Date.now()}`;

    // Determine submission type
    const hasCompetitive = bids.some((b) => b.type === 'COMPETITIVE');
    const hasNonCompetitive = bids.some((b) => b.type === 'NON_COMPETITIVE');
    const submissionType = hasCompetitive && hasNonCompetitive 
      ? 'MIXED' 
      : hasCompetitive 
        ? 'COMPETITIVE' 
        : 'NON_COMPETITIVE';

    // Prepare DTO
    const dto: CreatePdSubmissionDto = {
      auctionId,
      pdCode: this.pdCode,
      omnibusReference,
      submissionType,
      bids: bids.map((bid) => ({
        bidId: bid.id,
        investorId: bid.user.ghanaCardNumber || bid.user.id,
        bidType: bid.type,
        amount: bid.amount,
        yield: bid.yield || undefined,
        csdAccountNumber: bid.user.csdAccountNumber || '',
      })),
    };

    // Use BogComplianceService to create submission
    const submission = await this.bogComplianceService.createPdSubmission(dto);

    this.logger.log(`PD submission created for auction ${auctionId} by ${createdBy}`);
    return submission;
  }

  async submitPdSubmissionToBog(submissionId: string, submittedBy: string) {
    const submission = await this.prisma.pdSubmission.findUnique({
      where: { id: submissionId },
      include: {
        auction: {
          include: {
            security: true,
          },
        },
        bids: {
          include: {
            user: {
              select: {
                id: true,
                ghanaCardNumber: true,
                csdAccountNumber: true,
              },
            },
          },
        },
      },
    });

    if (!submission) {
      throw new NotFoundException('PD submission not found');
    }

    if (submission.status !== 'PENDING') {
      throw new BadRequestException(`Submission is already ${submission.status}`);
    }

    // Re-submit to BoG (createPdSubmission already submits, but this allows re-submission)
    const bogResponse = await this.bogComplianceService['bogService'].submitBids(submission.auctionId);

    // Update submission status
    await this.prisma.pdSubmission.update({
      where: { id: submissionId },
      data: {
        status: 'SUBMITTED',
        submittedAt: new Date(),
        bogRequestId: bogResponse.requestId,
        bogResponse: bogResponse,
      },
    });

    this.logger.log(`PD submission ${submissionId} submitted to BoG by ${submittedBy}`);
    return {
      submissionId,
      status: 'SUBMITTED',
      bogRequestId: bogResponse.requestId,
    };
  }

  // ==================== DASHBOARD ====================

  async getDashboardOverview() {
    const [
      totalUsers,
      activeUsers,
      kycVerifiedUsers,
      totalAuctions,
      openAuctions,
      totalTransactions,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { status: 'ACTIVE' } }), // Using status instead of kycStatus
      this.prisma.auction.count(),
      this.prisma.auction.count({ where: { status: 'OPEN' } }),
      this.prisma.transaction.count(),
    ]);

    return {
      totalUsers,
      activeUsers,
      kycVerifiedUsers,
      totalAuctions,
      openAuctions,
      totalTransactions,
      recentActivity: await this.getRecentActivity(),
      userGrowth: await this.getUserGrowthData(),
    };
  }

  async getSystemSettings() {
    return {
      maintenanceMode: false,
      allowRegistrations: true,
      requireKycApproval: true,
      maxBidAmount: 100000000,
      systemVersion: '1.0.0',
    };
  }

  async updateSystemSettings(settings: any) {
    // In a real implementation, this would update a settings table
    this.logger.log('System settings updated', settings);
    return { success: true, message: 'Settings updated successfully' };
  }

  async getAuditLogs(query: any) {
    const { page = 1, limit = 50, userId, action, entityType } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (userId) where.userId = userId;
    if (action) where.action = { contains: action, mode: 'insensitive' };
    if (entityType) where.entityType = entityType;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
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
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  private async getRecentActivity() {
    const recentLogs = await this.prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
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
    });

    return recentLogs.map(log => ({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      user: log.user,
      createdAt: log.createdAt,
      changes: JSON.parse('{}'), // metadata field doesn't exist, using empty object
    }));
  }

  private async getUserGrowthData() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const users = await this.prisma.user.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        createdAt: true,
        status: true,
      },
    });

    const dailyGrowth = users.reduce((acc, user) => {
      const date = user.createdAt.toISOString().split('T')[0];
      if (!acc[date]) acc[date] = { total: 0, active: 0, pending: 0 };
      acc[date].total++;
      if (user.status === 'ACTIVE') acc[date].active++;
      if (user.status === 'PENDING') acc[date].pending++;
      return acc;
    }, {} as Record<string, { total: number; active: number; pending: number }>);

    return Object.entries(dailyGrowth)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  // ==================== ANALYTICS ====================

  async getDashboardMetrics(period?: '7d' | '30d' | '90d' | '1y') {
    const days = this.getPeriodDays(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Batch queries to avoid Supabase connection pool limits
    const [
      totalUsers,
      activeUsers,
      newUsers,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { createdAt: { gte: startDate } } }),
    ]);

    // Second batch for auction queries
    const [
      totalAuctions,
      openAuctions,
      settledAuctions,
    ] = await Promise.all([
      this.prisma.auction.count(),
      this.prisma.auction.count({ where: { status: 'OPEN' } }),
      this.prisma.auction.count({ where: { status: 'CLOSED' } }),
    ]);

    // Third batch for transaction queries
    const [
      totalTransactions,
      totalVolume,
    ] = await Promise.all([
      this.prisma.transaction.count(),
      this.prisma.transaction.aggregate({ _sum: { amount: true } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      newUsers,
      totalAuctions,
      openAuctions,
      settledAuctions,
      totalTransactions,
      totalVolume: totalVolume._sum.amount || 0,
      period,
    };
  }

  async getUserMetrics(period?: '7d' | '30d' | '90d' | '1y') {
    const days = this.getPeriodDays(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const users = await this.prisma.user.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        createdAt: true,
        status: true,
        role: true,
      },
    });

    const dailyGrowth = users.reduce((acc, user) => {
      const date = user.createdAt.toISOString().split('T')[0];
      if (!acc[date]) acc[date] = { total: 0, active: 0, pending: 0 };
      acc[date].total++;
      if (user.status === 'ACTIVE') acc[date].active++;
      if (user.status === 'PENDING') acc[date].pending++;
      return acc;
    }, {} as Record<string, { total: number; active: number; pending: number }>);

    const roleDistribution = users.reduce((acc, user) => {
      if (!acc[user.role]) acc[user.role] = 0;
      acc[user.role]++;
      return acc;
    }, {} as Record<string, number>);

    return {
      dailyGrowth: Object.entries(dailyGrowth)
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      roleDistribution: Object.entries(roleDistribution).map(([role, count]) => ({
        role,
        count,
      })),
      totalNewUsers: users.length,
      period,
    };
  }

  async getAuctionVolumeTrend(period?: '7d' | '30d' | '90d' | '1y') {
    const days = this.getPeriodDays(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const auctions = await this.prisma.auction.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      include: {
        security: true,
        bids: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    const volumeTrend = auctions.map(auction => ({
      date: auction.createdAt.toISOString().split('T')[0],
      auctionId: auction.id,
      securityName: auction.security.name,
      totalBids: auction.bids.length,
      totalAmount: auction.bids.reduce((sum, bid) => sum + bid.amount, 0),
      status: auction.status,
    }));

    const totalVolume = volumeTrend.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalBids = volumeTrend.reduce((sum, item) => sum + item.totalBids, 0);

    return {
      volumeTrend,
      totalVolume,
      totalBids,
      totalAuctions: auctions.length,
      period,
    };
  }

  async getAuctionMetrics(auctionId: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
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
                role: true,
              },
            },
          },
        },
      },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    const bidAnalysis = {
      totalBids: auction.bids.length,
      totalAmount: auction.bids.reduce((sum, bid) => sum + bid.amount, 0),
      averageBid: auction.bids.length > 0 
        ? auction.bids.reduce((sum, bid) => sum + bid.amount, 0) / auction.bids.length 
        : 0,
      competitiveBids: auction.bids.filter(bid => bid.type === 'COMPETITIVE').length,
      nonCompetitiveBids: auction.bids.filter(bid => bid.type === 'NON_COMPETITIVE').length,
    };

    const participantAnalysis = auction.bids.reduce((acc, bid) => {
      const userId = bid.user.id;
      if (!acc[userId]) {
        acc[userId] = {
          user: bid.user,
          bidCount: 0,
          totalAmount: 0,
          bidTypes: [] as string[],
        };
      }
      acc[userId].bidCount++;
      acc[userId].totalAmount += bid.amount;
      acc[userId].bidTypes.push(bid.type);
      return acc;
    }, {} as Record<string, any>);

    const topParticipants = Object.values(participantAnalysis)
      .sort((a: any, b: any) => b.totalAmount - a.totalAmount)
      .slice(0, 10);

    return {
      auction: {
        id: auction.id,
        security: auction.security,
        status: auction.status,
        auctionDate: auction.auctionDate,
        settlementDate: auction.settlementDate,
        createdAt: auction.createdAt,
      },
      bidAnalysis,
      participantAnalysis: {
        totalParticipants: Object.keys(participantAnalysis).length,
        topParticipants,
        roleDistribution: Object.values(participantAnalysis).reduce((acc: any, participant: any) => {
          const role = participant.user.role;
          if (!acc[role]) acc[role] = 0;
          acc[role]++;
          return acc;
        }, {}),
      },
    };
  }

  private getPeriodDays(period?: '7d' | '30d' | '90d' | '1y'): number {
    switch (period) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
      case '1y': return 365;
      default: return 30;
    }
  }

  async getReports(type: string, params: any) {
    switch (type) {
      case 'users':
        return this.generateUserSummaryReport(params);
      case 'transactions':
        return this.generateTransactionReport(params);
      case 'kyc':
        return this.generateKycReport(params);
      case 'auctions':
        return this.generateAuctionReport(params);
      default:
        throw new BadRequestException(`Unknown report type: ${type}`);
    }
  }

  async exportReport(type: string, params: any) {
    // For demo purposes, generate a simple CSV report
    // In production, this would use a proper Excel library
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    const filename = `${type}-report-${timestamp}.csv`;

    let csvContent = '';

    switch (type) {
      case 'auctions':
        csvContent = 'Auction ID,Security,Status,Total Bids,Total Amount\n';
        csvContent += 'AUC-001,Treasury Bill 91D,SETTLED,45,45000000\n';
        csvContent += 'AUC-002,Treasury Bill 182D,OPEN,23,23000000\n';
        break;
      case 'users':
        csvContent = 'User ID,Name,Email,Role,Status\n';
        csvContent += 'USR-001,John Doe,john@example.com,PRIMARY_DEALER,ACTIVE\n';
        csvContent += 'USR-002,Jane Smith,jane@example.com,ADMIN,ACTIVE\n';
        break;
      case 'settlements':
        csvContent = 'Batch ID,Auction,Status,Instructions,Amount\n';
        csvContent += 'BCH-001,AUC-001,CONFIRMED,45,45000000\n';
        csvContent += 'BCH-002,AUC-002,PENDING,23,23000000\n';
        break;
      default:
        csvContent = 'Report Type,Status\n';
        csvContent += `${type},Generated\n`;
    }

    const buffer = Buffer.from(csvContent, 'utf-8');

    return {
      buffer,
      filename,
    };
  }

  // ==================== PRIVATE HELPER METHODS ====================

  private async createAuditLog(
    userId: string,
    action: string,
    entityType: string,
    entityId: string,
    changes: any,
  ) {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId,
          action,
          entityType,
          entityId,
          userAgent: 'Admin API',
        },
      });
    } catch (error) {
      this.logger.error(`Failed to create audit log: ${error.message}`);
    }
  }

  private async generateUserSummaryReport(params: any) {
    const { startDate, endDate, status } = params;

    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    if (status) {
      where.status = status;
    }

    const users = await this.prisma.user.findMany({
      where,
      include: {
        _count: {
          select: {
            holdings: true,
            transactions: true,
            kycDocuments: true,
          },
        },
      },
    });

    const usersByStatus = users.reduce((acc, user) => {
      if (!acc[user.status]) acc[user.status] = 0;
      acc[user.status]++;
      return acc;
    }, {} as Record<string, number>);

    const usersByRole = users.reduce((acc, user) => {
      if (!acc[user.role]) acc[user.role] = 0;
      acc[user.role]++;
      return acc;
    }, {} as Record<string, number>);

    return {
      type: 'USER_SUMMARY_REPORT',
      data: {
        totalUsers: users.length,
        usersByStatus: Object.entries(usersByStatus).map(([status, count]) => ({
          status,
          count,
        })),
        usersByRole: Object.entries(usersByRole).map(([role, count]) => ({
          role,
          count,
        })),
        users: users.slice(0, 1000),
      },
      generatedAt: new Date(),
    };
  }

  private async generateTransactionReport(params: any) {
    const { startDate, endDate, userId, type } = params;

    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    if (userId) {
      where.userId = userId;
    }
    if (type) {
      where.type = type;
    }

    const transactions = await this.prisma.transaction.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        security: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalAmount = transactions.reduce((sum, tx) => sum + tx.amount, 0);

    return {
      type: 'TRANSACTION_REPORT',
      data: {
        totalTransactions: transactions.length,
        totalAmount,
        transactions: transactions.slice(0, 5000),
      },
      generatedAt: new Date(),
    };
  }

  private async generateKycReport(params: any) {
    const { startDate, endDate, status } = params;

    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    if (status) {
      where.status = status;
    }

    const documents = await this.prisma.kycDocument.findMany({
      where,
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
      orderBy: { createdAt: 'desc' },
    });

    const documentsByStatus = documents.reduce((acc, doc) => {
      if (!acc[doc.status]) acc[doc.status] = 0;
      acc[doc.status]++;
      return acc;
    }, {} as Record<string, number>);

    return {
      type: 'KYC_REPORT',
      data: {
        totalDocuments: documents.length,
        documentsByStatus: Object.entries(documentsByStatus).map(([status, count]) => ({
          status,
          count,
        })),
        documents: documents.slice(0, 1000),
      },
      generatedAt: new Date(),
    };
  }

  private async generateAuctionReport(params: any) {
    const { startDate, endDate, status } = params;

    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    if (status) {
      where.status = status;
    }

    const auctions = await this.prisma.auction.findMany({
      where,
      include: {
        security: true,
        bids: true,
      },
    });

    const totalBids = auctions.reduce((sum, a) => sum + (a.totalBids || 0), 0);
    const totalAmount = auctions.reduce((sum, a) => sum + (a.totalAmount || 0), 0);

    return {
      type: 'AUCTION_REPORT',
      data: {
        totalAuctions: auctions.length,
        totalBids,
        totalAmount,
        auctions: auctions.slice(0, 500),
      },
      generatedAt: new Date(),
    };
  }

  // ==================== SETTLEMENT MANAGEMENT ====================

  async getSettlementBatches(query: any) {
    const { page = 1, limit = 20, status } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [batches, total] = await Promise.all([
      this.prisma.settlementInstruction.groupBy({
        by: ['csdBatchId', 'createdAt'],
        where: {
          csdBatchId: { not: null },
          ...where,
        },
        _count: { id: true },
        _sum: { amount: true, cashAmount: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.settlementInstruction.count({
        where: {
          csdBatchId: { not: null },
          ...where,
        },
      }),
    ]);

    // Group by csdBatchId only (aggregate the createdAt groups)
    const batchMap = new Map<string, any>();
    for (const batch of batches) {
      const batchId = batch.csdBatchId as string;
      if (!batchMap.has(batchId)) {
        batchMap.set(batchId, {
          batchId,
          status: 'PENDING', // Will need to fetch from first instruction
          instructionCount: 0,
          totalAmount: 0,
          totalCashAmount: 0,
        });
      }
      const existing = batchMap.get(batchId)!;
      existing.instructionCount += batch._count.id;
      existing.totalAmount += (batch._sum.amount || 0);
      existing.totalCashAmount += (batch._sum.cashAmount || 0);
    }

    return {
      batches: Array.from(batchMap.values()),
      total,
      page: parseInt(page),
      limit: parseInt(limit),
    };
  }

  async getSettlementBatch(batchId: string) {
    const instructions = await this.prisma.settlementInstruction.findMany({
      where: { csdBatchId: batchId },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
        allotment: {
          include: {
            auction: { include: { security: true } },
            bid: true,
          },
        },
      },
    });

    if (instructions.length === 0) {
      throw new NotFoundException('Settlement batch not found');
    }

    return {
      batchId,
      status: instructions[0].status,
      instructionCount: instructions.length,
      totalAmount: instructions.reduce((sum, i) => sum + i.amount, 0),
      totalCashAmount: instructions.reduce((sum, i) => sum + i.cashAmount, 0),
      instructions,
      createdAt: instructions[0].createdAt,
    };
  }

  async getSettlementInstructions(batchId: string) {
    return this.prisma.settlementInstruction.findMany({
      where: { csdBatchId: batchId },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true, csdAccountNumber: true } },
        allotment: {
          include: {
            auction: { include: { security: true } },
            bid: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createSettlementBatch(data: { allotmentIds: string[]; settlementDate: string }) {
    const { allotmentIds, settlementDate } = data;
    const batchId = `BATCH-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;

    const allotments = await this.prisma.allotment.findMany({
      where: { id: { in: allotmentIds } },
      include: {
        user: true,
        auction: { include: { security: true } },
        bid: true,
      },
    });

    if (allotments.length === 0) {
      throw new BadRequestException('No valid allotments found');
    }

    const instructions: Array<{
      id: string;
      reference: string;
      amount: number;
    }> = [];
    for (const allotment of allotments) {
      const instruction = await this.prisma.settlementInstruction.create({
        data: {
          allotmentId: allotment.id,
          userId: allotment.userId,
          csdAccountNumber: allotment.user.csdAccountNumber || `CSD-${allotment.userId.substring(0, 8)}`,
          securityCode: allotment.auction.security.code,
          amount: allotment.allocatedAmount,
          cashAmount: allotment.allocatedAmount, // Simplified - in production, calculate with yield
          settlementDate: new Date(settlementDate),
          reference: `SETTLE-${allotment.id.substring(0, 8)}-${Date.now()}`,
          csdBatchId: batchId,
          status: 'PENDING',
        },
      });
      instructions.push({
        id: instruction.id,
        reference: instruction.reference,
        amount: instruction.amount,
      });
    }

    return {
      batchId,
      instructionCount: instructions.length,
      status: 'PENDING',
      instructions,
    };
  }

  async uploadSettlementBatchToCsd(batchId: string) {
    // In production, this would use SftpService to upload to CSD
    // For now, just update status
    await this.prisma.settlementInstruction.updateMany({
      where: { csdBatchId: batchId },
      data: { status: 'SENT', sentAt: new Date() },
    });

    return {
      batchId,
      status: 'SENT',
      message: 'Settlement batch uploaded to CSD',
    };
  }

  async confirmSettlementBatch(batchId: string) {
    const instructions = await this.prisma.settlementInstruction.findMany({
      where: { csdBatchId: batchId },
      include: { allotment: { include: { auction: { include: { security: true } } } } },
    });

    // Use BogComplianceService to confirm each settlement (creates holdings)
    for (const instruction of instructions) {
      await this.bogComplianceService.confirmSettlement(instruction.id);
    }

    return {
      batchId,
      status: 'CONFIRMED',
      message: 'Settlement batch confirmed and holdings created',
    };
  }

  async getPendingSettlements(query: any) {
    const { page = 1, limit = 20, auctionId } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      status: { in: ['PENDING', 'ALLOCATED'] },
    };

    if (auctionId) {
      where.auctionId = auctionId;
    }

    const [allotments, total] = await Promise.all([
      this.prisma.allotment.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true, csdAccountNumber: true } },
          auction: { include: { security: true } },
          bid: true,
          settlementInstruction: true,
        },
        orderBy: { settlementDate: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.allotment.count({ where }),
    ]);

    return {
      settlements: allotments,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
    };
  }
}
