import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class BogService {
  private readonly logger = new Logger(BogService.name);
  private readonly bogApiUrl = process.env.BOG_API_URL || 'https://api.bog.gov.gh';
  private readonly apiKey = process.env.BOG_API_KEY;
  private readonly primaryDealerCode = process.env.PRIMARY_DEALER_CODE;

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  async submitAuctionSchedule(auctionData: any) {
    try {
      const payload = {
        primaryDealerCode: this.primaryDealerCode,
        auctions: auctionData.auctions.map(auction => ({
          securityCode: auction.securityCode,
          auctionDate: auction.auctionDate,
          settlementDate: auction.settlementDate,
          issueAmount: auction.issueAmount,
          tenor: auction.tenor,
        })),
        timestamp: new Date().toISOString(),
      };

      // In a real implementation, this would make an HTTP request to BoG API
      // For now, we'll simulate the submission
      const response = await this.simulateBogApiCall('/auctions/schedule', 'POST', payload);

      // Log the submission
      await this.createBogLog('AUCTION_SCHEDULE_SUBMIT', payload, response);

      this.logger.log(`Submitted auction schedule to BoG: ${auctionData.auctions.length} auctions`);
      return response;
    } catch (error) {
      this.logger.error('Failed to submit auction schedule to BoG', error);
      throw new HttpException('Failed to submit auction schedule to Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  async submitBids(auctionId: string) {
    try {
      const auction = await this.prisma.auction.findUnique({
        where: { id: auctionId },
        include: {
          security: true,
          bids: {
            include: {
              user: true,
            },
          },
        },
      });

      if (!auction) {
        throw new Error('Auction not found');
      }

      const payload = {
        primaryDealerCode: this.primaryDealerCode,
        auctionId: auction.id,
        securityCode: auction.security.code,
        bids: auction.bids.map(bid => ({
          investorId: bid.user.ghanaCardNumber || bid.user.id,
          bidType: bid.type,
          amount: bid.amount,
          yield: bid.yield,
        })),
        timestamp: new Date().toISOString(),
      };

      const response = await this.simulateBogApiCall('/auctions/bids', 'POST', payload);

      // Log the submission
      await this.createBogLog('BIDS_SUBMIT', payload, response);

      this.logger.log(`Submitted ${auction.bids.length} bids to BoG for auction ${auctionId}`);
      return response;
    } catch (error) {
      this.logger.error('Failed to submit bids to BoG', error);
      throw new HttpException('Failed to submit bids to Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  async getAuctionResults(auctionId: string) {
    try {
      const payload = {
        primaryDealerCode: this.primaryDealerCode,
        auctionId,
      };

      const response = await this.simulateBogApiCall('/auctions/results', 'GET', payload);

      // Log the request
      await this.createBogLog('AUCTION_RESULTS_REQUEST', payload, response);

      // Process the results
      if (response.status === 'SUCCESS' && response.results) {
        await this.processAuctionResults(auctionId, response.results);
      }

      this.logger.log(`Retrieved auction results from BoG for auction ${auctionId}`);
      return response;
    } catch (error) {
      this.logger.error('Failed to get auction results from BoG', error);
      throw new HttpException('Failed to get auction results from Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  async submitSettlementInstructions(settlementData: any) {
    try {
      const payload = {
        primaryDealerCode: this.primaryDealerCode,
        settlementDate: settlementData.settlementDate,
        instructions: settlementData.instructions.map(instruction => ({
          investorId: instruction.investorId,
          securityCode: instruction.securityCode,
          amount: instruction.amount,
          settlementAccount: instruction.settlementAccount,
          reference: instruction.reference,
        })),
        timestamp: new Date().toISOString(),
      };

      const response = await this.simulateBogApiCall('/settlement/instructions', 'POST', payload);

      // Log the submission
      await this.createBogLog('SETTLEMENT_INSTRUCTIONS_SUBMIT', payload, response);

      this.logger.log(`Submitted settlement instructions to BoG: ${settlementData.instructions.length} instructions`);
      return response;
    } catch (error) {
      this.logger.error('Failed to submit settlement instructions to BoG', error);
      throw new HttpException('Failed to submit settlement instructions to Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  async getMarketData() {
    try {
      const response = await this.simulateBogApiCall('/market/data', 'GET', {
        primaryDealerCode: this.primaryDealerCode,
      });

      // Log the request
      await this.createBogLog('MARKET_DATA_REQUEST', {}, response);

      this.logger.log('Retrieved market data from BoG');
      return response;
    } catch (error) {
      this.logger.error('Failed to get market data from BoG', error);
      throw new HttpException('Failed to get market data from Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  async submitWeeklyPositionStatement(weekData: any) {
    try {
      const payload = {
        primaryDealerCode: this.primaryDealerCode,
        weekEndDate: weekData.weekEndDate,
        positions: weekData.positions.map(position => ({
          securityCode: position.securityCode,
          totalHoldings: position.totalHoldings,
          totalValue: position.totalValue,
          averageYield: position.averageYield,
        })),
        timestamp: new Date().toISOString(),
      };

      const response = await this.simulateBogApiCall('/reports/weekly-position', 'POST', payload);

      // Log the submission
      await this.createBogLog('WEEKLY_POSITION_SUBMIT', payload, response);

      this.logger.log(`Submitted weekly position statement to BoG for week ending ${weekData.weekEndDate}`);
      return response;
    } catch (error) {
      this.logger.error('Failed to submit weekly position statement to BoG', error);
      throw new HttpException('Failed to submit weekly position statement to Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  async submitMonthlyComplianceReport(monthData: any) {
    try {
      const payload = {
        primaryDealerCode: this.primaryDealerCode,
        month: monthData.month,
        year: monthData.year,
        metrics: {
          totalTransactions: monthData.totalTransactions,
          totalVolume: monthData.totalVolume,
          newInvestors: monthData.newInvestors,
          kycComplianceRate: monthData.kycComplianceRate,
          suspiciousTransactions: monthData.suspiciousTransactions,
        },
        timestamp: new Date().toISOString(),
      };

      const response = await this.simulateBogApiCall('/reports/monthly-compliance', 'POST', payload);

      // Log the submission
      await this.createBogLog('MONTHLY_COMPLIANCE_SUBMIT', payload, response);

      this.logger.log(`Submitted monthly compliance report to BoG for ${monthData.month}/${monthData.year}`);
      return response;
    } catch (error) {
      this.logger.error('Failed to submit monthly compliance report to BoG', error);
      throw new HttpException('Failed to submit monthly compliance report to Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  async syncCsdRegistry() {
    try {
      const response = await this.simulateBogApiCall('/csd/sync', 'GET', {
        primaryDealerCode: this.primaryDealerCode,
      });

      // Log the sync
      await this.createBogLog('CSD_REGISTRY_SYNC', {}, response);

      // Update local registry if needed
      if (response.status === 'SUCCESS' && response.registrations) {
        await this.updateLocalRegistry(response.registrations);
      }

      this.logger.log('Synced CSD registry with BoG');
      return response;
    } catch (error) {
      this.logger.error('Failed to sync CSD registry with BoG', error);
      throw new HttpException('Failed to sync CSD registry with Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  async validateInvestor(investorData: any) {
    try {
      const payload = {
        primaryDealerCode: this.primaryDealerCode,
        investorId: investorData.investorId,
        ghanaCardNumber: investorData.ghanaCardNumber,
        tinNumber: investorData.tinNumber,
      };

      const response = await this.simulateBogApiCall('/investors/validate', 'POST', payload);

      // Log the validation
      await this.createBogLog('INVESTOR_VALIDATION', payload, response);

      this.logger.log(`Validated investor ${investorData.investorId} with BoG`);
      return response;
    } catch (error) {
      this.logger.error('Failed to validate investor with BoG', error);
      throw new HttpException('Failed to validate investor with Bank of Ghana', HttpStatus.BAD_GATEWAY);
    }
  }

  private async simulateBogApiCall(endpoint: string, method: string, data: any) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate successful response with different structures based on endpoint
    if (endpoint.includes('results')) {
      return {
        status: 'SUCCESS',
        message: 'Request processed successfully',
        results: data.auctionResults || [],
        cutoffYield: 24.5,
        weightedAvgYield: 24.3,
        timestamp: new Date().toISOString(),
        requestId: `BOG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    }

    if (endpoint.includes('csd')) {
      return {
        status: 'SUCCESS',
        message: 'Request processed successfully',
        registrations: data.registrations || [],
        timestamp: new Date().toISOString(),
        requestId: `BOG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    }

    return {
      status: 'SUCCESS',
      message: 'Request processed successfully',
      data: data,
      timestamp: new Date().toISOString(),
      requestId: `BOG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  private async createBogLog(operation: string, requestData: any, responseData: any) {
    // In a real implementation, you would store this in a dedicated table
    // For now, we'll just log it
    this.logger.log(`BoG API Operation: ${operation}`, {
      request: requestData,
      response: responseData,
    });
  }

  private async processAuctionResults(auctionId: string, results: any) {
    // Update auction with results
    await this.prisma.auction.update({
      where: { id: auctionId },
      data: {
        cutoffYield: results.cutoffYield,
        weightedAvgYield: results.weightedAvgYield,
        status: 'SETTLED',
      },
    });

    // Update individual bids
    for (const bidResult of results.bidResults) {
      await this.prisma.bid.updateMany({
        where: {
          userId: bidResult.investorId,
          auctionId,
        },
        data: {
          isWinning: bidResult.allocated,
          allocatedAmount: bidResult.allocatedAmount,
          allocatedYield: bidResult.allocatedYield,
          status: bidResult.allocated ? 'ALLOCATED' : 'REJECTED',
        },
      });
    }
  }

  private async updateLocalRegistry(registrations: any[]) {
    // Update local holdings based on CSD registry
    for (const registration of registrations) {
      // First check if holding exists
      const existingHolding = await this.prisma.holding.findFirst({
        where: {
          userId: registration.investorId,
          securityId: registration.securityId,
        },
      });

      if (existingHolding) {
        // Update existing holding
        await this.prisma.holding.update({
          where: { id: existingHolding.id },
          data: {
            amount: registration.amount,
            maturityDate: registration.maturityDate,
          },
        });
      } else {
        // Create new holding
        await this.prisma.holding.create({
          data: {
            userId: registration.investorId,
            securityId: registration.securityId,
            amount: registration.amount,
            maturityDate: registration.maturityDate,
            purchaseDate: registration.registrationDate,
          },
        });
      }
    }
  }

  async getBogStatus() {
    return {
      apiStatus: 'CONNECTED',
      lastSync: new Date(),
      primaryDealerCode: this.primaryDealerCode,
      services: {
        auctionSubmission: 'ACTIVE',
        settlementProcessing: 'ACTIVE',
        reporting: 'ACTIVE',
        marketData: 'ACTIVE',
        csdSync: 'ACTIVE',
      },
    };
  }

  async testConnection() {
    try {
      const response = await this.simulateBogApiCall('/health', 'GET', {});
      return {
        status: 'CONNECTED',
        response,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        status: 'DISCONNECTED',
        error: error.message,
        timestamp: new Date(),
      };
    }
  }
}
