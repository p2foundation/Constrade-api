import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EmailService } from '../../email/email.service';
import { GenerateContractDto, TransactionReportDto, ComplianceReportDto, ContractType } from './dto/contracts.dto';

@Injectable()
export class ContractsService {
  private readonly logger = new Logger(ContractsService.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  /**
   * Generate contract for allocation (allotment)
   */
  async generateAllocationContract(allotmentId: string): Promise<any> {
    try {
      const allotment = await this.prisma.allotment.findUnique({
        where: { id: allotmentId },
        include: {
          user: true,
          bid: true,
          auction: {
            include: {
              security: true,
            },
          },
        },
      });

      if (!allotment) {
        throw new Error(`Allotment not found: ${allotmentId}`);
      }

      const contractNumber = `ALLOC-${allotment.auctionId.substring(0, 8).toUpperCase()}-${Date.now()}`;
      const contractData = await this.generateAllocationNotice({
        id: allotment.id,
        user: allotment.user,
        auction: {
          title: allotment.auction.security.name,
          securityType: allotment.auction.security.type,
          maturityDate: allotment.auction.security.maturityDate,
          settlementDate: allotment.settlementDate,
        },
        bid: {
          referenceNumber: `BID-${allotment.bidId.substring(0, 8).toUpperCase()}`,
          price: allotment.clearingYield ? 100 - (allotment.clearingYield / 100) : null,
          yield: allotment.clearingYield,
        },
        amount: allotment.allocatedAmount,
        allocatedAmount: allotment.allocatedAmount,
        allocatedYield: allotment.clearingYield,
        createdAt: allotment.createdAt,
      });

      // Save contract to database
      const contract = await this.prisma.contract.create({
        data: {
          contractNumber,
          contractType: 'ALLOCATION_NOTICE',
          entityType: 'ALLOTMENT',
          entityId: allotment.id,
          userId: allotment.userId,
          contractData: contractData as any,
          pdfGenerated: false,
          emailSent: false,
        },
      });

      // Update allotment with contract reference
      await this.prisma.allotment.update({
        where: { id: allotmentId },
        data: {
          contractId: contract.id,
          contractGeneratedAt: new Date(),
        },
      });

      // Generate PDF (placeholder - implement actual PDF generation)
      const pdfBuffer = await this.generateContractPDF({
        id: contract.id,
        contractType: contract.contractType,
        contractData,
      });

      // Update contract with PDF URL (in real implementation, upload to S3/storage)
      const pdfUrl = `/api/v1/contracts/${contract.id}/pdf`;
      await this.prisma.contract.update({
        where: { id: contract.id },
        data: {
          pdfUrl,
          pdfGenerated: true,
        },
      });

      // Send email with contract
      await this.emailService.sendAllocationNoticeEmail(
        allotment.user.email,
        allotment.user.firstName || 'Valued Customer',
        allotment.auction.security.name,
        allotment.allocatedAmount,
        allotment.clearingYield || 0,
        allotment.settlementDate,
        contract.id,
        allotment.user.id,
      );

      // Update contract email status
      await this.prisma.contract.update({
        where: { id: contract.id },
        data: {
          emailSent: true,
          emailSentAt: new Date(),
        },
      });

      this.logger.log(`Allocation contract generated: ${contract.id} for allotment ${allotmentId}`);
      return contract;
    } catch (error) {
      this.logger.error(`Failed to generate allocation contract for ${allotmentId}:`, error);
      throw error;
    }
  }

  /**
   * Generate contract for trade (both buyer and seller)
   */
  async generateTradeContract(tradeId: string, side: 'BUY' | 'SELL'): Promise<any> {
    try {
      const trade = await this.prisma.trade.findUnique({
        where: { id: tradeId },
        include: {
          security: true,
          buyer: true,
          seller: true,
          buyOrder: true,
          sellOrder: true,
        },
      });

      if (!trade) {
        throw new Error(`Trade not found: ${tradeId}`);
      }

      const user = side === 'BUY' ? trade.buyer : trade.seller;
      const contractNumber = `TRADE-${trade.tradeNumber}-${side}-${Date.now()}`;

      const contractData = await this.generateTradeConfirmation({
        id: trade.id,
        user,
        auction: {
          title: trade.security.name,
          securityType: trade.security.type,
        },
        bid: {
          price: trade.price,
        },
        amount: trade.amount,
        quantity: trade.quantity,
        tradeNumber: trade.tradeNumber,
        createdAt: trade.tradeDate,
        settlementDate: trade.settlementDate,
        fees: {
          commission: trade.commission,
          stampDuty: trade.stampDuty,
          secFee: trade.secFee,
          totalFees: trade.totalFees,
        },
      });

      // Save contract to database
      const contract = await this.prisma.contract.create({
        data: {
          contractNumber,
          contractType: 'TRADE_CONFIRMATION',
          entityType: 'TRADE',
          entityId: trade.id,
          userId: user.id,
          contractData: contractData as any,
          pdfGenerated: false,
          emailSent: false,
        },
      });

      // Update trade with contract reference
      const updateData: any = {};
      if (side === 'BUY') {
        updateData.buyerContractId = contract.id;
        updateData.buyerContractGeneratedAt = new Date();
      } else {
        updateData.sellerContractId = contract.id;
        updateData.sellerContractGeneratedAt = new Date();
      }
      await this.prisma.trade.update({
        where: { id: tradeId },
        data: updateData,
      });

      // Generate PDF
      const pdfBuffer = await this.generateContractPDF({
        id: contract.id,
        contractType: contract.contractType,
        contractData,
      });

      // Update contract with PDF URL
      const pdfUrl = `/api/v1/contracts/${contract.id}/pdf`;
      await this.prisma.contract.update({
        where: { id: contract.id },
        data: {
          pdfUrl,
          pdfGenerated: true,
        },
      });

      // Send email with contract
      await this.emailService.sendTradeConfirmationEmail(
        user.email,
        user.firstName || 'Valued Customer',
        trade.security.name,
        trade.quantity,
        trade.price,
        trade.amount,
        trade.tradeNumber,
        side,
        contract.id,
        user.id,
      );

      // Update contract email status
      await this.prisma.contract.update({
        where: { id: contract.id },
        data: {
          emailSent: true,
          emailSentAt: new Date(),
        },
      });

      this.logger.log(`Trade contract generated: ${contract.id} for trade ${tradeId} (${side})`);
      return contract;
    } catch (error) {
      this.logger.error(`Failed to generate trade contract for ${tradeId} (${side}):`, error);
      throw error;
    }
  }

  /**
   * Generate contract for bid confirmation
   */
  async generateBidConfirmationContract(bidId: string): Promise<any> {
    try {
      const bid = await this.prisma.bid.findUnique({
        where: { id: bidId },
        include: {
          user: true,
          auction: {
            include: {
              security: true,
            },
          },
        },
      });

      if (!bid) {
        throw new Error(`Bid not found: ${bidId}`);
      }

      const contractNumber = `BID-${bidId.substring(0, 8).toUpperCase()}-${Date.now()}`;
      const contractData = await this.generateBidConfirmation({
        id: bid.id,
        user: bid.user,
        auction: {
          title: bid.auction.security.name,
          securityType: bid.auction.security.type,
          maturityDate: bid.auction.security.maturityDate,
        },
        bid: {
          referenceNumber: `BID-${bidId.substring(0, 8).toUpperCase()}`,
          price: bid.yield ? 100 - (bid.yield / 100) : null,
          yield: bid.yield,
        },
        amount: bid.amount,
        type: bid.type,
        status: bid.status,
        createdAt: bid.createdAt,
      });

      // Save contract to database
      const contract = await this.prisma.contract.create({
        data: {
          contractNumber,
          contractType: 'BID_CONFIRMATION',
          entityType: 'BID',
          entityId: bid.id,
          userId: bid.userId,
          contractData: contractData as any,
          pdfGenerated: false,
          emailSent: false,
        },
      });

      // Generate PDF
      const pdfBuffer = await this.generateContractPDF({
        id: contract.id,
        contractType: contract.contractType,
        contractData,
      });

      // Update contract with PDF URL
      const pdfUrl = `/api/v1/contracts/${contract.id}/pdf`;
      await this.prisma.contract.update({
        where: { id: contract.id },
        data: {
          pdfUrl,
          pdfGenerated: true,
        },
      });

      this.logger.log(`Bid confirmation contract generated: ${contract.id} for bid ${bidId}`);
      return contract;
    } catch (error) {
      this.logger.error(`Failed to generate bid confirmation contract for ${bidId}:`, error);
      throw error;
    }
  }

  async generateContract(generateContractDto: GenerateContractDto) {
    try {
      // Legacy method - redirect to specific methods based on type
      switch (generateContractDto.contractType) {
        case ContractType.ALLOCATION_NOTICE:
          return this.generateAllocationContract(generateContractDto.transactionId);
        case ContractType.TRADE_CONFIRMATION:
          // For trades, need to specify side - default to BUY
          return this.generateTradeContract(generateContractDto.transactionId, 'BUY');
        case ContractType.BID_CONFIRMATION:
          return this.generateBidConfirmationContract(generateContractDto.transactionId);
        default:
          throw new Error('Unsupported contract type');
      }
    } catch (error) {
      this.logger.error('Failed to generate contract:', error);
      throw error;
    }
  }

  async getTransactionContract(transactionId: string) {
    // Try to find contract by entityId (allotment, trade, or bid)
    const contract = await this.prisma.contract.findFirst({
      where: {
        OR: [
          { entityId: transactionId, entityType: 'ALLOTMENT' },
          { entityId: transactionId, entityType: 'TRADE' },
          { entityId: transactionId, entityType: 'BID' },
        ],
      },
      include: {
        user: true,
        allotment: {
          include: {
            auction: {
              include: {
                security: true,
              },
            },
          },
        },
        buyerTrade: {
          include: {
            security: true,
          },
        },
        sellerTrade: {
          include: {
            security: true,
          },
        },
      },
    });

    if (!contract) {
      throw new Error(`Contract not found for transaction ${transactionId}`);
    }

    return contract;
  }

  async getUserContracts(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [contracts, total] = await Promise.all([
      this.prisma.contract.findMany({
        where: { userId },
        orderBy: { generatedAt: 'desc' },
        skip,
        take: limit,
        include: {
          allotment: {
            include: {
              auction: {
                include: {
                  security: true,
                },
              },
            },
          },
          buyerTrade: {
            include: {
              security: true,
            },
          },
          sellerTrade: {
            include: {
              security: true,
            },
          },
        },
      }),
      this.prisma.contract.count({
        where: { userId },
      }),
    ]);

    return {
      contracts: contracts.map((c) => ({
        id: c.id,
        contractNumber: c.contractNumber,
        contractType: c.contractType,
        entityType: c.entityType,
        entityId: c.entityId,
        pdfUrl: c.pdfUrl,
        pdfGenerated: c.pdfGenerated,
        emailSent: c.emailSent,
        emailSentAt: c.emailSentAt,
        generatedAt: c.generatedAt,
        createdAt: c.createdAt,
        // Include related entity data for display
        relatedEntity: c.allotment
          ? {
              type: 'ALLOTMENT',
              security: c.allotment.auction.security.name,
              amount: c.allotment.allocatedAmount,
            }
          : c.buyerTrade
            ? {
                type: 'TRADE',
                security: c.buyerTrade.security.name,
                amount: c.buyerTrade.amount,
                side: 'BUY',
              }
            : c.sellerTrade
              ? {
                  type: 'TRADE',
                  security: c.sellerTrade.security.name,
                  amount: c.sellerTrade.amount,
                  side: 'SELL',
                }
              : null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getContractById(contractId: string, userId?: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id: contractId },
      include: {
        user: true,
        allotment: {
          include: {
            auction: {
              include: {
                security: true,
              },
            },
          },
        },
        buyerTrade: {
          include: {
            security: true,
            buyer: true,
            seller: true,
          },
        },
        sellerTrade: {
          include: {
            security: true,
            buyer: true,
            seller: true,
          },
        },
      },
    });

    if (!contract) {
      throw new Error('Contract not found');
    }

    // If userId provided, verify ownership
    if (userId && contract.userId !== userId) {
      throw new Error('Unauthorized access to contract');
    }

    return contract;
  }

  async generateTransactionReport(reportDto: TransactionReportDto) {
    try {
      // Mock transactions for demo
      const transactions = [
        {
          id: 'txn_001',
          createdAt: new Date(),
          user: {
            id: 'user_001',
            email: 'investor@constantcap.com.gh',
            firstName: 'Kwame',
            lastName: 'Asante',
            role: 'RETAIL'
          },
          auction: {
            id: 'auction_001',
            title: '91-Day Treasury Bill',
            securityType: 'TREASURY_BILL'
          },
          type: 'BID',
          status: 'EXECUTED',
          amount: 1000000
        },
        {
          id: 'txn_002',
          createdAt: new Date(),
          user: {
            id: 'user_002',
            email: 'pd_bank@constantcap.com.gh',
            firstName: 'Primary',
            lastName: 'Dealer',
            role: 'PRIMARY_DEALER'
          },
          auction: {
            id: 'auction_002',
            title: '2-Year Government Bond',
            securityType: 'GOVERNMENT_BOND'
          },
          type: 'TRADE',
          status: 'EXECUTED',
          amount: 50000000
        }
      ];

      // Generate report data
      const reportData = {
        period: {
          start: reportDto.startDate,
          end: reportDto.endDate
        },
        summary: {
          totalTransactions: transactions.length,
          totalVolume: transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0),
          uniqueUsers: new Set(transactions.map(tx => tx.user.id)).size,
          successfulTransactions: transactions.filter(tx => tx.status === 'EXECUTED').length,
          failedTransactions: transactions.filter(tx => tx.status === 'FAILED').length
        },
        transactions: transactions.map(tx => ({
          id: tx.id,
          timestamp: tx.createdAt,
          user: `${tx.user.firstName} ${tx.user.lastName}`,
          email: tx.user.email,
          role: tx.user.role,
          type: tx.type,
          status: tx.status,
          amount: tx.amount,
          security: tx.auction?.title || 'N/A'
        }))
      };

      // Generate PDF report
      const pdfBuffer = await this.generateTransactionReportPDF(reportData);

      return {
        reportData,
        pdfBuffer,
        generatedAt: new Date()
      };
    } catch (error) {
      this.logger.error('Failed to generate transaction report:', error);
      throw error;
    }
  }

  async generateComplianceReport(params: ComplianceReportDto) {
    try {
      // Mock transactions for compliance report
      const transactions = [
        {
          id: 'txn_001',
          createdAt: new Date(),
          userId: 'user_001',
          amount: 1000000,
          user: {
            id: 'user_001',
            email: 'investor@constantcap.com.gh',
            firstName: 'Kwame',
            lastName: 'Asante',
            role: 'RETAIL',
            kycStatus: 'VERIFIED',
            csdAccountStatus: 'ACTIVE'
          },
          riskLevel: 'LOW',
          complianceFlags: []
        },
        {
          id: 'txn_002',
          createdAt: new Date(),
          userId: 'user_002',
          amount: 5000000,
          user: {
            id: 'user_002',
            email: 'suspicious@unknown.com',
            firstName: 'Unknown',
            lastName: 'User',
            role: 'RETAIL',
            kycStatus: 'PENDING',
            csdAccountStatus: 'INACTIVE'
          },
          riskLevel: 'HIGH',
          complianceFlags: ['SUSPICIOUS_ACTIVITY', 'LARGE_AMOUNT']
        }
      ];

      // Analyze compliance data
      const complianceData = {
        period: {
          start: params.startDate || 'All time',
          end: params.endDate || 'Present'
        },
        summary: {
          totalTransactions: transactions.length,
          highRiskTransactions: transactions.filter(tx => tx.riskLevel === 'HIGH').length,
          suspiciousActivities: transactions.filter(tx => 
            tx.complianceFlags && tx.complianceFlags.length > 0
          ).length,
          usersWithIssues: new Set(
            transactions
              .filter(tx => tx.riskLevel === 'HIGH' || (tx.complianceFlags && tx.complianceFlags.length > 0))
              .map(tx => tx.userId)
          ).size
        },
        riskBreakdown: {
          low: transactions.filter(tx => tx.riskLevel === 'LOW').length,
          medium: transactions.filter(tx => tx.riskLevel === 'MEDIUM').length,
          high: transactions.filter(tx => tx.riskLevel === 'HIGH').length
        },
        complianceFlags: transactions
          .filter(tx => tx.complianceFlags && tx.complianceFlags.length > 0)
          .flatMap(tx => tx.complianceFlags)
          .reduce((acc, flag) => {
            acc[flag] = (acc[flag] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
        flaggedTransactions: transactions
          .filter(tx => tx.riskLevel === 'HIGH' || (tx.complianceFlags && tx.complianceFlags.length > 0))
          .map(tx => ({
            id: tx.id,
            timestamp: tx.createdAt,
            user: `${tx.user.firstName} ${tx.user.lastName}`,
            email: tx.user.email,
            riskLevel: tx.riskLevel,
            complianceFlags: tx.complianceFlags,
            amount: tx.amount
          }))
      };

      // Generate PDF compliance report
      const pdfBuffer = await this.generateComplianceReportPDF(complianceData);

      return {
        complianceData,
        pdfBuffer,
        generatedAt: new Date()
      };
    } catch (error) {
      this.logger.error('Failed to generate compliance report:', error);
      throw error;
    }
  }

  async generateBatchContracts(transactionIds: string[], contractType: ContractType) {
    const results = {
      successful: 0,
      failed: 0,
      errors: [] as string[]
    };

    for (const transactionId of transactionIds) {
      try {
        await this.generateContract({
          transactionId,
          contractType
        });
        results.successful++;
      } catch (error: any) {
        results.failed++;
        results.errors.push(`Transaction ${transactionId}: ${error.message}`);
      }
    }

    return results;
  }

  /**
   * Generate contracts for all allocations in an auction
   */
  async generateAuctionAllocationContracts(auctionId: string): Promise<{
    successful: number;
    failed: number;
    errors: string[];
  }> {
    const results = {
      successful: 0,
      failed: 0,
      errors: [] as string[],
    };

    // Get all allotments for this auction
    const allotments = await this.prisma.allotment.findMany({
      where: {
        auctionId,
        status: 'PENDING',
      },
    });

    this.logger.log(`Generating contracts for ${allotments.length} allotments in auction ${auctionId}`);

    for (const allotment of allotments) {
      try {
        await this.generateAllocationContract(allotment.id);
        results.successful++;
      } catch (error: any) {
        results.failed++;
        results.errors.push(`Allotment ${allotment.id}: ${error.message}`);
        this.logger.error(`Failed to generate contract for allotment ${allotment.id}:`, error);
      }
    }

    this.logger.log(
      `Auction contract generation complete: ${results.successful} successful, ${results.failed} failed`,
    );

    return results;
  }

  async downloadContractPDF(contractId: string) {
    try {
      const contract = await this.prisma.contract.findUnique({
        where: { id: contractId },
        include: {
          user: true,
          allotment: {
            include: {
              auction: {
                include: {
                  security: true,
                },
              },
            },
          },
          buyerTrade: {
            include: {
              security: true,
            },
          },
          sellerTrade: {
            include: {
              security: true,
            },
          },
        },
      });

      if (!contract) {
        throw new Error('Contract not found');
      }

      // Generate PDF from contract data
      const pdfBuffer = await this.generateContractPDF({
        id: contract.id,
        contractType: contract.contractType,
        contractData: contract.contractData,
        contractNumber: contract.contractNumber,
      });

      return pdfBuffer;
    } catch (error) {
      this.logger.error('Failed to download contract PDF:', error);
      throw error;
    }
  }

  private async generateBidConfirmation(transaction: any) {
    const user = transaction.user;
    const auction = transaction.auction;
    const bid = transaction.bid;

    return {
      template: 'bid_confirmation',
      data: {
        contractNumber: `BID-${transaction.id.substring(0, 8).toUpperCase()}`,
        transactionId: transaction.id,
        bidReference: bid?.referenceNumber || `BID-${transaction.id.substring(0, 8).toUpperCase()}`,
        user: {
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
          email: user.email,
          csdAccount: user.csdAccountNumber || 'Pending',
          ghanaCard: user.ghanaCardNumber || 'N/A',
        },
        auction: {
          title: auction?.title || auction?.security?.name || 'Treasury Security',
          securityType: auction?.securityType || auction?.security?.type || 'TREASURY_BILL',
          isin: auction?.security?.isin || auction?.security?.code || 'N/A',
          maturityDate: auction?.maturityDate || auction?.security?.maturityDate,
          auctionDate: auction?.auctionDate,
          settlementDate: auction?.settlementDate,
        },
        bid: {
          amount: transaction.amount,
          price: bid?.price || (bid?.yield ? 100 - (bid.yield / 100) : null),
          yield: bid?.yield || transaction.yield,
          type: transaction.type || bid?.type || 'NON_COMPETITIVE',
          submittedAt: transaction.createdAt,
        },
        status: transaction.status || 'SUBMITTED',
        generatedAt: new Date(),
        dealer: 'Constant Capital Ghana Limited',
        regulatoryInfo: {
          license: 'SEC Licensed',
          regulator: 'Bank of Ghana',
        },
      },
    };
  }

  private async generateTradeConfirmation(transaction: any) {
    const user = transaction.user;
    const security = transaction.auction || transaction.security;

    return {
      template: 'trade_confirmation',
      data: {
        contractNumber: `TRADE-${transaction.tradeNumber || transaction.id.substring(0, 8).toUpperCase()}`,
        transactionId: transaction.id,
        tradeReference: transaction.tradeNumber || `TRADE-${Date.now()}`,
        user: {
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
          email: user.email,
          csdAccount: user.csdAccountNumber || 'Pending',
        },
        security: {
          name: security?.name || security?.title || 'Treasury Security',
          symbol: security?.code || security?.isin || 'N/A',
          type: security?.type || security?.securityType || 'TREASURY_BILL',
          isin: security?.isin || security?.code || 'N/A',
        },
        trade: {
          quantity: transaction.quantity || transaction.amount,
          price: transaction.price || transaction.bid?.price,
          amount: transaction.amount,
          side: transaction.side || 'BUY',
          executedAt: transaction.createdAt || transaction.tradeDate,
        },
        fees: transaction.fees || {
          commission: 0,
          stampDuty: 0,
          secFee: 0,
          totalFees: 0,
        },
        settlement: {
          settlementDate: transaction.settlementDate || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          settlementCycle: 'T+2',
          status: 'PENDING',
        },
        generatedAt: new Date(),
        dealer: 'Constant Capital Ghana Limited',
        regulatoryInfo: {
          license: 'SEC Licensed',
          regulator: 'Bank of Ghana',
        },
      },
    };
  }

  private async generateAllocationNotice(transaction: any) {
    const user = transaction.user;
    const auction = transaction.auction;

    return {
      template: 'allocation_notice',
      data: {
        contractNumber: `ALLOC-${transaction.id.substring(0, 8).toUpperCase()}`,
        transactionId: transaction.id,
        allocationReference: `ALLOC-${Date.now()}`,
        user: {
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
          email: user.email,
          csdAccount: user.csdAccountNumber || 'Pending',
          ghanaCard: user.ghanaCardNumber || 'N/A',
        },
        auction: {
          title: auction?.title || auction?.security?.name || 'Treasury Security',
          securityType: auction?.securityType || auction?.security?.type || 'TREASURY_BILL',
          isin: auction?.security?.isin || auction?.security?.code || 'N/A',
          maturityDate: auction?.maturityDate || auction?.security?.maturityDate,
          auctionDate: auction?.auctionDate,
        },
        allocation: {
          allocatedAmount: transaction.allocatedAmount || transaction.amount,
          allocationPrice: transaction.bid?.price || (transaction.allocatedYield ? 100 - (transaction.allocatedYield / 100) : null),
          yield: transaction.allocatedYield || transaction.bid?.yield,
          allocationRatio: transaction.allocatedAmount && transaction.amount
            ? ((transaction.allocatedAmount / transaction.amount) * 100).toFixed(2)
            : '100.00',
          allocationDate: transaction.createdAt,
        },
        settlement: {
          settlementDate: auction?.settlementDate || transaction.settlementDate,
          settlementAmount: transaction.allocatedAmount || transaction.amount,
        },
        generatedAt: new Date(),
        dealer: 'Constant Capital Ghana Limited',
        regulatoryInfo: {
          license: 'SEC Licensed',
          regulator: 'Bank of Ghana',
        },
      },
    };
  }

  private async generateSettlementAgreement(transaction: any) {
    return {
      template: 'settlement_agreement',
      data: {
        transactionId: transaction.id,
        settlementReference: `SETTLE-${Date.now()}`,
        parties: {
          investor: {
            name: `${transaction.user.firstName} ${transaction.user.lastName}`,
            email: transaction.user.email,
            csdAccount: transaction.user.csdAccountNumber
          },
          dealer: 'Constant Capital Ghana Limited'
        },
        security: {
          symbol: transaction.auction?.title,
          type: transaction.auction?.securityType,
          isin: 'GH1234567890'
        },
        terms: {
          principalAmount: transaction.amount,
          settlementAmount: transaction.amount,
          settlementDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          currency: 'GHS'
        },
        generatedAt: new Date()
      }
    };
  }

  private async generateContractPDF(contract: any): Promise<Buffer> {
    // Mock PDF generation for demo - returns basic contract data as buffer
    const contractData = JSON.stringify({
      contractId: contract.id,
      transactionId: contract.transactionId,
      type: contract.contractType,
      generatedAt: new Date().toISOString(),
      data: contract.contractData
    }, null, 2);
    
    return Buffer.from(contractData, 'utf-8');
  }

  private async generateTransactionReportPDF(reportData: any): Promise<Buffer> {
    // Mock PDF generation for demo - returns report data as buffer
    const reportContent = JSON.stringify({
      title: 'Transaction Report',
      period: reportData.period,
      summary: reportData.summary,
      generatedAt: new Date().toISOString()
    }, null, 2);
    
    return Buffer.from(reportContent, 'utf-8');
  }

  private async generateComplianceReportPDF(complianceData: any): Promise<Buffer> {
    // Mock PDF generation for demo - returns compliance data as buffer
    const complianceContent = JSON.stringify({
      title: 'Compliance Report',
      period: complianceData.period,
      summary: complianceData.summary,
      riskBreakdown: complianceData.riskBreakdown,
      generatedAt: new Date().toISOString()
    }, null, 2);
    
    return Buffer.from(complianceContent, 'utf-8');
  }
}
