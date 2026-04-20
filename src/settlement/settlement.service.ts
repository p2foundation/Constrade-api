import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';

export interface SettlementBankDetails {
  bankName: string;
  swiftCode: string;
  accountName: string;
  accountNumber: string;
  branch: string;
  contactEmail: string;
  contactPhone: string[];
}

export interface SettlementTimeline {
  activity: string;
  timeline: string;
}

@Injectable()
export class SettlementService {
  private readonly logger = new Logger(SettlementService.name);

  // Constant Capital settlement bank details
  private readonly bankDetails: SettlementBankDetails = {
    bankName: 'Zenith Bank Ghana',
    swiftCode: 'ZEBLGHAC',
    accountName: 'Constant Capital - Collection Account Tbills',
    accountNumber: '6010109500',
    branch: 'Head Office',
    contactEmail: 'trading@constantcap.com.gh',
    contactPhone: ['0302500386', '0244836183', '0500793944'],
  };

  private readonly settlementTimeline: SettlementTimeline[] = [
    { activity: 'Tendering of Orders', timeline: 'Order book opens on Thursdays and closes on Fridays at 10:00 AM. Amendment of order ends at 11:00 AM on Friday.' },
    { activity: 'Contract Note', timeline: 'Contract notes will be sent to Trustees and Fund Managers, at the latest Sunday evening.' },
    { activity: 'Settlement of Trades', timeline: 'Transfer of funds should be credited to Constant Capital\'s collection account by Monday 9:00 or at the latest by 10:00 AM on Monday.' },
    { activity: 'Proof of Settlement', timeline: 'Proof of settlement should be sent through email: trading@constantcap.com.gh' },
  ];

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  /**
   * Get settlement bank details
   */
  getSettlementBankDetails(): SettlementBankDetails {
    return this.bankDetails;
  }

  /**
   * Get settlement timeline
   */
  getSettlementTimeline(): SettlementTimeline[] {
    return this.settlementTimeline;
  }

  /**
   * Get pending settlements for a user
   */
  async getUserPendingSettlements(userId: string) {
    const allotments = await this.prisma.allotment.findMany({
      where: {
        userId,
        status: { in: ['PENDING', 'ALLOCATED'] },
      },
      include: {
        bid: true,
        auction: {
          include: { security: true },
        },
        settlementInstruction: true,
        contract: true,
      },
      orderBy: { settlementDate: 'asc' },
    });

    return allotments.map((a) => ({
      id: a.id,
      securityName: a.auction.security.name,
      securityCode: a.auction.security.code,
      securityType: a.auction.security.type,
      allocatedAmount: a.allocatedAmount,
      clearingYield: a.clearingYield,
      settlementDate: a.settlementDate,
      auctionDate: a.auction.auctionDate,
      status: a.status,
      contractId: a.contractId,
      contractNumber: a.contract?.contractNumber || null,
      settlementInstruction: a.settlementInstruction
        ? {
            id: a.settlementInstruction.id,
            reference: a.settlementInstruction.reference,
            status: a.settlementInstruction.status,
            cashAmount: a.settlementInstruction.cashAmount,
          }
        : null,
      bankDetails: this.bankDetails,
    }));
  }

  /**
   * Get all pending settlements (admin)
   */
  async getAllPendingSettlements(page = 1, limit = 50) {
    const skip = (page - 1) * limit;

    const [settlements, total] = await Promise.all([
      this.prisma.allotment.findMany({
        where: { status: { in: ['PENDING', 'ALLOCATED'] } },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              accountType: true,
              organizationName: true,
            },
          },
          bid: true,
          auction: {
            include: { security: true },
          },
          settlementInstruction: true,
          contract: true,
        },
        orderBy: { settlementDate: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.allotment.count({
        where: { status: { in: ['PENDING', 'ALLOCATED'] } },
      }),
    ]);

    return {
      settlements: settlements.map((a) => ({
        id: a.id,
        user: {
          id: a.user.id,
          name: `${a.user.firstName || ''} ${a.user.lastName || ''}`.trim() || a.user.email,
          email: a.user.email,
          accountType: a.user.accountType,
          organization: a.user.organizationName,
        },
        securityName: a.auction.security.name,
        securityCode: a.auction.security.code,
        allocatedAmount: a.allocatedAmount,
        clearingYield: a.clearingYield,
        settlementDate: a.settlementDate,
        auctionDate: a.auction.auctionDate,
        status: a.status,
        contractId: a.contractId,
        contractNumber: a.contract?.contractNumber || null,
        settlementInstruction: a.settlementInstruction
          ? {
              reference: a.settlementInstruction.reference,
              status: a.settlementInstruction.status,
              cashAmount: a.settlementInstruction.cashAmount,
            }
          : null,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Confirm settlement for an allotment
   */
  async confirmSettlement(allotmentId: string, paymentReference: string) {
    const allotment = await this.prisma.allotment.findUnique({
      where: { id: allotmentId },
      include: {
        user: true,
        auction: { include: { security: true } },
        settlementInstruction: true,
      },
    });

    if (!allotment) {
      throw new NotFoundException('Allotment not found');
    }

    // Update allotment status
    await this.prisma.allotment.update({
      where: { id: allotmentId },
      data: { status: 'SETTLED' },
    });

    // Update settlement instruction if exists
    if (allotment.settlementInstruction) {
      await this.prisma.settlementInstruction.update({
        where: { id: allotment.settlementInstruction.id },
        data: {
          status: 'CONFIRMED',
          confirmedAt: new Date(),
        },
      });
    }

    // Update bid status
    await this.prisma.bid.update({
      where: { id: allotment.bidId },
      data: {
        status: 'SETTLED',
        earmarkReference: paymentReference,
        fundsEarmarked: true,
      },
    });

    this.logger.log(`Settlement confirmed for allotment ${allotmentId} with reference ${paymentReference}`);

    return { message: 'Settlement confirmed successfully', allotmentId, paymentReference };
  }

  /**
   * Send contract notes to all allocated users for an auction
   */
  async distributeContractNotes(auctionId: string) {
    const allotments = await this.prisma.allotment.findMany({
      where: {
        auctionId,
        status: { in: ['PENDING', 'ALLOCATED'] },
      },
      include: {
        user: true,
        auction: { include: { security: true } },
        contract: true,
      },
    });

    const results = { sent: 0, failed: 0, errors: [] as string[] };

    for (const allotment of allotments) {
      try {
        if (!allotment.contract) {
          results.errors.push(`No contract for allotment ${allotment.id}`);
          results.failed++;
          continue;
        }

        await this.emailService.sendContractNoteWithSettlement(
          allotment.user.email,
          allotment.user.firstName || 'Valued Customer',
          {
            contractNumber: allotment.contract.contractNumber,
            securityName: allotment.auction.security.name,
            securityCode: allotment.auction.security.code,
            amount: allotment.allocatedAmount,
            yield: allotment.clearingYield,
            settlementDate: allotment.settlementDate,
            maturityDate: allotment.auction.security.maturityDate,
            contractId: allotment.contract.id,
          },
          allotment.user.id,
        );

        results.sent++;
        this.logger.log(`Contract note sent to ${allotment.user.email} for allotment ${allotment.id}`);
      } catch (error: any) {
        results.failed++;
        results.errors.push(`${allotment.user.email}: ${error.message}`);
        this.logger.error(`Failed to send contract note to ${allotment.user.email}:`, error);
      }
    }

    this.logger.log(`Contract note distribution for auction ${auctionId}: ${results.sent} sent, ${results.failed} failed`);
    return results;
  }

  /**
   * Get settlement summary for an auction
   */
  async getAuctionSettlementSummary(auctionId: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        security: true,
        allotments: {
          include: {
            user: {
              select: { id: true, email: true, firstName: true, lastName: true, accountType: true },
            },
            contract: true,
            settlementInstruction: true,
          },
        },
      },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    const totalAllocated = auction.allotments.reduce((sum, a) => sum + a.allocatedAmount, 0);
    const settled = auction.allotments.filter((a) => a.status === 'SETTLED');
    const pending = auction.allotments.filter((a) => a.status !== 'SETTLED');

    return {
      auction: {
        id: auction.id,
        auctionCode: auction.auctionCode,
        securityName: auction.security.name,
        securityCode: auction.security.code,
        auctionDate: auction.auctionDate,
        settlementDate: auction.settlementDate,
        cutoffYield: auction.cutoffYield,
        weightedAvgYield: auction.weightedAvgYield,
      },
      summary: {
        totalAllotments: auction.allotments.length,
        totalAllocated,
        settledCount: settled.length,
        settledAmount: settled.reduce((sum, a) => sum + a.allocatedAmount, 0),
        pendingCount: pending.length,
        pendingAmount: pending.reduce((sum, a) => sum + a.allocatedAmount, 0),
        contractsGenerated: auction.allotments.filter((a) => a.contractId).length,
        contractsEmailed: auction.allotments.filter((a) => a.contract?.emailSent).length,
      },
      allotments: auction.allotments.map((a) => ({
        id: a.id,
        user: {
          name: `${a.user.firstName || ''} ${a.user.lastName || ''}`.trim() || a.user.email,
          email: a.user.email,
          accountType: a.user.accountType,
        },
        allocatedAmount: a.allocatedAmount,
        clearingYield: a.clearingYield,
        status: a.status,
        contractGenerated: !!a.contractId,
        contractEmailed: a.contract?.emailSent || false,
        settlementStatus: a.settlementInstruction?.status || 'NOT_CREATED',
      })),
      bankDetails: this.bankDetails,
      timeline: this.settlementTimeline,
    };
  }
}
