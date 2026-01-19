import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BogService } from './bog.service';
import { NotificationService } from '../notification/notification.service';
import { ContractsService } from '../admin/contracts/contracts.service';
import { CreateClientOrderDto } from './dto/create-client-order.dto';
import { CreatePdSubmissionDto } from './dto/create-pd-submission.dto';
import { AuctionResultDto } from './dto/auction-result.dto';
import { CreateSettlementInstructionDto } from './dto/create-settlement-instruction.dto';
import { BidType } from '@prisma/client';
import { AuditService, AuditAction } from '../common/services/audit.service';

/**
 * BoG Compliance Service
 * Implements the complete Ghana BoG-compliant Treasury trading flow:
 * 1. Client Order Capture (with KYC/CSD validation)
 * 2. Funds Earmark
 * 3. PD Omnibus Submission
 * 4. Auction Result Processing
 * 5. Client Allocation
 * 6. Settlement Instruction Generation
 * 7. Regulatory Reporting
 */
@Injectable()
export class BogComplianceService {
  private readonly logger = new Logger(BogComplianceService.name);
  private readonly pdCode = process.env.PRIMARY_DEALER_CODE || 'PD-CONST-001';

  constructor(
    private prisma: PrismaService,
    private bogService: BogService,
    private notificationService: NotificationService,
    private contractsService: ContractsService,
    private auditService: AuditService,
  ) {}

  /**
   * STEP 1 & 2: Capture client order with full validation
   * Validates: KYC, CSD account, funds availability
   */
  async captureClientOrder(userId: string, dto: CreateClientOrderDto) {
    const startTime = Date.now();

    // 1. Validate user and KYC status
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { bankAccounts: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isKycVerified) {
      throw new BadRequestException('KYC verification required before placing orders');
    }

    // 2. Validate CSD account
    if (!user.csdAccountNumber || user.csdAccountStatus !== 'ACTIVE') {
      throw new BadRequestException(
        'Active CSD account required. Please complete CSD registration.',
      );
    }

    if (user.csdAccountNumber !== dto.csdAccountNumber) {
      throw new BadRequestException('CSD account number mismatch');
    }

    // 3. Validate auction exists and is open
    const auction = await this.prisma.auction.findUnique({
      where: { id: dto.auctionId },
      include: { security: true },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== 'OPEN') {
      throw new BadRequestException('Auction is not open for bidding');
    }

    // 4. Validate bid amount limits
    if (dto.amount < auction.minBidAmount) {
      throw new BadRequestException(
        `Minimum bid amount is GHS ${auction.minBidAmount}`,
      );
    }

    if (auction.maxBidAmount && dto.amount > auction.maxBidAmount) {
      throw new BadRequestException(
        `Maximum bid amount is GHS ${auction.maxBidAmount}`,
      );
    }

    // 5. Validate competitive bid has yield
    if (dto.bidType === BidType.COMPETITIVE && !dto.yield) {
      throw new BadRequestException('Yield is required for competitive bids');
    }

    // 6. Check funds availability
    const fundsCheck = await this.checkFundsAvailability(userId, dto.amount);
    if (!fundsCheck.sufficient) {
      throw new BadRequestException(
        `Insufficient funds. Required: GHS ${dto.amount}, Available: GHS ${fundsCheck.available}`,
      );
    }

    // 7. Create bid with earmark
    const bid = await this.prisma.bid.create({
      data: {
        userId,
        auctionId: dto.auctionId,
        type: dto.bidType,
        amount: dto.amount,
        yield: dto.yield,
        status: 'PENDING',
        csdAccountNumber: dto.csdAccountNumber,
        fundsEarmarked: dto.autoEarmarkFunds ?? true,
        earmarkReference: `EARMK-${Date.now()}-${userId.substring(0, 8)}`,
      },
      include: {
        auction: { include: { security: true } },
        user: true,
      },
    });

    // 8. Earmark funds if requested
    if (dto.autoEarmarkFunds) {
      await this.earmarkFunds(userId, dto.amount, bid.earmarkReference!);
    }

    // 9. Log the order capture
    await this.createBogApiLog({
      operation: 'CLIENT_ORDER_CAPTURE',
      endpoint: '/api/v1/clients/orders',
      method: 'POST',
      requestPayload: dto,
      responsePayload: { bidId: bid.id, status: 'CAPTURED' },
      success: true,
      userId,
      auctionId: dto.auctionId,
      duration: Date.now() - startTime,
    });

    // 10. Send confirmation notification
    await this.notificationService.sendBidConfirmationNotification(bid);

    this.logger.log(
      `Client order captured: User ${userId}, Bid ${bid.id}, Amount GHS ${dto.amount}`,
    );

    return {
      bidId: bid.id,
      status: 'CAPTURED',
      earmarked: bid.fundsEarmarked,
      earmarkReference: bid.earmarkReference,
      message: 'Order captured successfully. Funds earmarked for settlement.',
    };
  }

  /**
   * STEP 3: Aggregate client bids and submit to BoG as PD omnibus
   */
  async createPdSubmission(dto: CreatePdSubmissionDto) {
    const startTime = Date.now();

    // 1. Validate auction
    const auction = await this.prisma.auction.findUnique({
      where: { id: dto.auctionId },
      include: { security: true, bids: true },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    // 2. Validate all bids exist and are pending
    const bidIds = dto.bids.map((b) => b.bidId);
    const bids = await this.prisma.bid.findMany({
      where: {
        id: { in: bidIds },
        auctionId: dto.auctionId,
        status: 'PENDING',
      },
      include: { user: true },
    });

    if (bids.length !== bidIds.length) {
      throw new BadRequestException('Some bids are invalid or already submitted');
    }

    // 3. Calculate totals
    const totalAmount = bids.reduce((sum, bid) => sum + bid.amount, 0);

    // 4. Create PD submission record
    const pdSubmission = await this.prisma.pdSubmission.create({
      data: {
        auctionId: dto.auctionId,
        pdCode: dto.pdCode,
        omnibusReference: dto.omnibusReference,
        submissionType: dto.submissionType,
        totalAmount,
        bidCount: bids.length,
        status: 'PENDING',
      },
    });

    // 5. Link bids to PD submission
    await this.prisma.bid.updateMany({
      where: { id: { in: bidIds } },
      data: { pdSubmissionId: pdSubmission.id },
    });

    // 6. Prepare BoG submission payload
    const bogPayload = {
      primaryDealerCode: dto.pdCode,
      auctionId: dto.auctionId,
      securityCode: auction.security.code,
      omnibusReference: dto.omnibusReference,
      bids: dto.bids.map((b) => ({
        investorId: b.investorId,
        bidType: b.bidType,
        amount: b.amount,
        yield: b.yield,
        csdAccountNumber: b.csdAccountNumber,
      })),
      timestamp: new Date().toISOString(),
    };

    // 7. Submit to BoG (via existing bogService)
    const bogResponse = await this.bogService.submitBids(dto.auctionId);

    // 8. Update submission with BoG response
    await this.prisma.pdSubmission.update({
      where: { id: pdSubmission.id },
      data: {
        status: 'SUBMITTED',
        submittedAt: new Date(),
        bogRequestId: bogResponse.requestId,
        bogResponse: bogResponse,
        signedPayload: dto.signedBy,
      },
    });

    // 9. Log the submission
    await this.createBogApiLog({
      operation: 'PD_SUBMISSION',
      endpoint: '/auctions/bids',
      method: 'POST',
      requestPayload: bogPayload,
      responsePayload: bogResponse,
      success: bogResponse.status === 'SUCCESS',
      auctionId: dto.auctionId,
      duration: Date.now() - startTime,
    });

    this.logger.log(
      `PD submission created: ${dto.omnibusReference}, ${bids.length} bids, GHS ${totalAmount}`,
    );

    return {
      pdSubmissionId: pdSubmission.id,
      omnibusReference: dto.omnibusReference,
      bidCount: bids.length,
      totalAmount,
      status: 'SUBMITTED',
      bogRequestId: bogResponse.requestId,
    };
  }

  /**
   * STEP 4 & 5: Process BoG auction results and allocate to clients
   */
  async processAuctionResult(dto: AuctionResultDto) {
    const startTime = Date.now();

    // 1. Validate auction
    const auction = await this.prisma.auction.findUnique({
      where: { id: dto.auctionId },
      include: {
        security: true,
        pdSubmissions: { include: { bids: { include: { user: true } } } },
      },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    // 2. Update auction with results
    await this.prisma.auction.update({
      where: { id: dto.auctionId },
      data: {
        status: 'SETTLED',
        cutoffYield: dto.cutoffYield,
        weightedAvgYield: dto.weightedAvgYield,
      },
    });

    // 3. Process each PD allocation
    for (const pdAlloc of dto.pdAllocations) {
      const pdSubmission = await this.prisma.pdSubmission.findUnique({
        where: { omnibusReference: pdAlloc.omnibusReference },
        include: { bids: { include: { user: true } } },
      });

      if (!pdSubmission) {
        this.logger.warn(`PD submission not found: ${pdAlloc.omnibusReference}`);
        continue;
      }

      // 4. Update PD submission status
      await this.prisma.pdSubmission.update({
        where: { id: pdSubmission.id },
        data: {
          status: 'CONFIRMED',
          confirmedAt: new Date(),
        },
      });

      // 5. Allocate to individual clients (pro-rata or full for non-competitive)
      const totalRequested = pdSubmission.bids.reduce((sum, b) => sum + b.amount, 0);
      const allocationRatio = pdAlloc.allocatedAmount / totalRequested;

      for (const bid of pdSubmission.bids) {
        const allocatedAmount =
          bid.type === BidType.NON_COMPETITIVE
            ? bid.amount // Full allocation for non-competitive
            : Math.floor(bid.amount * allocationRatio); // Pro-rata for competitive

        // Create allotment record
        const allotment = await this.prisma.allotment.create({
          data: {
            bidId: bid.id,
            userId: bid.userId,
            auctionId: dto.auctionId,
            pdSubmissionId: pdSubmission.id,
            allocatedAmount,
            clearingYield: pdAlloc.clearingYield,
            settlementDate: auction.settlementDate,
            status: 'PENDING',
          },
        });

        // Update bid status
        await this.prisma.bid.update({
          where: { id: bid.id },
          data: {
            status: allocatedAmount > 0 ? 'ALLOCATED' : 'REJECTED',
            isWinning: allocatedAmount > 0,
            allocatedAmount,
            allocatedYield: pdAlloc.clearingYield,
          },
        });

        // Send notification to client
        if (allocatedAmount > 0) {
          await this.notificationService.sendBidWonNotification(
            bid,
            allocatedAmount,
            pdAlloc.clearingYield,
          );

          // Generate and send allocation contract
          try {
            await this.contractsService.generateAllocationContract(allotment.id);
            this.logger.log(`Allocation contract generated for allotment ${allotment.id}`);
          } catch (error) {
            this.logger.error(`Failed to generate allocation contract for ${allotment.id}:`, error);
            // Don't fail the allocation if contract generation fails
          }

          // Audit log allocation
          await this.auditService.logAllocationOperation(
            bid.userId,
            AuditAction.ALLOCATION_CREATE,
            allotment.id,
            {
              bidId: bid.id,
              auctionId: dto.auctionId,
              allocatedAmount,
              clearingYield: pdAlloc.clearingYield,
              metadata: {
                pdCode: pdAlloc.pdCode,
                omnibusReference: pdAlloc.omnibusReference,
              },
            },
          );
        } else {
          await this.notificationService.sendBidLostNotification(bid);
        }

        this.logger.log(
          `Allotment created: User ${bid.userId}, Amount GHS ${allocatedAmount}`,
        );
      }
    }

    // 6. Log the result processing
    await this.createBogApiLog({
      operation: 'AUCTION_RESULT_PROCESS',
      endpoint: '/webhooks/auction/result',
      method: 'POST',
      requestPayload: dto,
      responsePayload: { status: 'PROCESSED' },
      success: true,
      auctionId: dto.auctionId,
      duration: Date.now() - startTime,
    });

    this.logger.log(`Auction results processed: ${dto.auctionId}`);

    return {
      auctionId: dto.auctionId,
      status: 'PROCESSED',
      pdAllocations: dto.pdAllocations.length,
      message: 'Auction results processed and clients notified',
    };
  }

  /**
   * STEP 6: Generate CSD settlement instructions (CSV batch file)
   */
  async generateSettlementInstructions(dto: CreateSettlementInstructionDto) {
    const instructions: any[] = [];

    for (const item of dto.instructions) {
      const allotment = await this.prisma.allotment.findUnique({
        where: { id: item.allotmentId },
        include: {
          user: true,
          bid: true,
          auction: { include: { security: true } },
        },
      });

      if (!allotment) {
        this.logger.warn(`Allotment not found: ${item.allotmentId}`);
        continue;
      }

      // Ensure payment/earmark is confirmed before settlement
      const paymentReady =
        allotment.bid?.status === 'PAID' || allotment.bid?.fundsEarmarked;

      if (!paymentReady) {
        this.logger.warn(
          `Settlement blocked – payment not confirmed | allotmentId=${item.allotmentId} bidStatus=${allotment.bid?.status}`,
        );
        continue;
      }

      // Create settlement instruction
      const instruction = await this.prisma.settlementInstruction.create({
        data: {
          allotmentId: item.allotmentId,
          userId: allotment.userId,
          csdAccountNumber: item.csdAccountNumber,
          securityCode: item.securityCode,
          amount: item.amount,
          cashAmount: item.cashAmount,
          settlementDate: dto.settlementDate,
          settlementBankAccount: item.settlementBankAccount,
          reference: item.reference,
          csdBatchId: dto.csdBatchId,
          status: 'PENDING',
        },
      });

      instructions.push(instruction);

      // Update allotment
      await this.prisma.allotment.update({
        where: { id: item.allotmentId },
        data: { csdBatchId: dto.csdBatchId },
      });

      // Audit log settlement instruction creation
      await this.auditService.logSettlementOperation(
        allotment.userId,
        AuditAction.SETTLEMENT_CREATE,
        instruction.id,
        {
          batchId: dto.csdBatchId,
          amount: instruction.amount,
          status: 'PENDING',
          metadata: {
            csdAccountNumber: instruction.csdAccountNumber,
            securityCode: instruction.securityCode,
            settlementDate: instruction.settlementDate.toISOString(),
          },
        },
      );
    }

    this.logger.log(
      `Settlement instructions generated: Batch ${dto.csdBatchId}, ${instructions.length} instructions`,
    );

    return {
      csdBatchId: dto.csdBatchId,
      instructionCount: instructions.length,
      status: 'GENERATED',
      instructions: instructions.map((i) => ({
        id: i.id,
        reference: i.reference,
        csdAccountNumber: i.csdAccountNumber,
        amount: i.amount,
      })),
    };
  }

  /**
   * Generate CSD settlement CSV file
   */
  async generateCsdSettlementFile(csdBatchId: string): Promise<string> {
    const instructions = await this.prisma.settlementInstruction.findMany({
      where: { csdBatchId, status: 'PENDING' },
      include: { user: true },
    });

    // CSV Header
    const header =
      'settlement_id,csd_account,instrument_id,quantity,cash_amount,settle_date,participant_id,reference\n';

    // CSV Rows
    const rows = instructions.map((inst) => {
      return [
        inst.id,
        inst.csdAccountNumber,
        inst.securityCode,
        inst.amount,
        inst.cashAmount,
        inst.settlementDate.toISOString().split('T')[0],
        this.pdCode,
        inst.reference,
      ].join(',');
    });

    const csv = header + rows.join('\n');

    this.logger.log(
      `CSD settlement file generated: Batch ${csdBatchId}, ${instructions.length} rows`,
    );

    return csv;
  }

  /**
   * Confirm settlement (callback from CSD/Settlement Bank)
   */
  async confirmSettlement(settlementId: string) {
    const instruction = await this.prisma.settlementInstruction.findUnique({
      where: { id: settlementId },
      include: { allotment: { include: { auction: { include: { security: true } } } } },
    });

    if (!instruction) {
      throw new NotFoundException('Settlement instruction not found');
    }

    // Update instruction status
    await this.prisma.settlementInstruction.update({
      where: { id: settlementId },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date(),
      },
    });

    // Update allotment status
    await this.prisma.allotment.update({
      where: { id: instruction.allotmentId },
      data: { status: 'SETTLED' },
    });

    // Create holding for the user
    const holding = await this.prisma.holding.create({
      data: {
        userId: instruction.userId,
        securityId: instruction.allotment.auction.security.id,
        amount: instruction.amount,
        purchaseDate: new Date(),
        maturityDate: instruction.allotment.auction.security.maturityDate,
        couponRate: instruction.allotment.auction.security.couponRate,
      },
    });

    // Release earmarked funds
    await this.releaseEarmarkedFunds(instruction.userId, instruction.cashAmount);

    // Audit log settlement confirmation and holding creation
    await this.auditService.logSettlementOperation(
      instruction.userId,
      AuditAction.SETTLEMENT_CONFIRM,
      settlementId,
      {
        amount: instruction.amount,
        status: 'CONFIRMED',
        metadata: {
          holdingId: holding.id,
          securityId: holding.securityId,
          maturityDate: holding.maturityDate.toISOString(),
        },
      },
    );

    this.logger.log(`Settlement confirmed: ${settlementId}`);

    return {
      settlementId,
      status: 'CONFIRMED',
      message: 'Settlement confirmed and holding created',
    };
  }

  // Helper methods

  private async checkFundsAvailability(userId: string, amount: number) {
    // Simplified funds check - in production, integrate with payment gateway
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { transactions: { where: { status: 'COMPLETED' } } },
    });

    const deposits = user?.transactions
      .filter((t) => t.type === 'DEPOSIT')
      .reduce((sum, t) => sum + t.amount, 0) || 0;

    const withdrawals = user?.transactions
      .filter((t) => t.type === 'WITHDRAWAL' || t.type === 'BID')
      .reduce((sum, t) => sum + t.amount, 0) || 0;

    const available = deposits - withdrawals - (user?.earmarkedAmount || 0);

    return {
      sufficient: available >= amount,
      available,
      required: amount,
    };
  }

  private async earmarkFunds(userId: string, amount: number, reference: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        fundsStatus: 'EARMARKED',
        earmarkedAmount: { increment: amount },
      },
    });

    this.logger.log(`Funds earmarked: User ${userId}, Amount GHS ${amount}, Ref ${reference}`);
  }

  private async releaseEarmarkedFunds(userId: string, amount: number) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        earmarkedAmount: { decrement: amount },
      },
    });

    this.logger.log(`Funds released: User ${userId}, Amount GHS ${amount}`);
  }

  private async createBogApiLog(data: any) {
    await this.prisma.bogApiLog.create({
      data: {
        operation: data.operation,
        endpoint: data.endpoint,
        method: data.method,
        requestPayload: data.requestPayload,
        responsePayload: data.responsePayload,
        success: data.success,
        userId: data.userId,
        auctionId: data.auctionId,
        duration: data.duration,
        pdCode: this.pdCode,
      },
    });
  }
}
