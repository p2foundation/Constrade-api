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
var BogService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BogService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notification_service_1 = require("../notification/notification.service");
let BogService = BogService_1 = class BogService {
    prisma;
    notificationService;
    logger = new common_1.Logger(BogService_1.name);
    bogApiUrl = process.env.BOG_API_URL || 'https://api.bog.gov.gh';
    apiKey = process.env.BOG_API_KEY;
    primaryDealerCode = process.env.PRIMARY_DEALER_CODE;
    constructor(prisma, notificationService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
    }
    async submitAuctionSchedule(auctionData) {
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
            const response = await this.simulateBogApiCall('/auctions/schedule', 'POST', payload);
            await this.createBogLog('AUCTION_SCHEDULE_SUBMIT', payload, response);
            this.logger.log(`Submitted auction schedule to BoG: ${auctionData.auctions.length} auctions`);
            return response;
        }
        catch (error) {
            this.logger.error('Failed to submit auction schedule to BoG', error);
            throw new common_1.HttpException('Failed to submit auction schedule to Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async submitBids(auctionId) {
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
            await this.createBogLog('BIDS_SUBMIT', payload, response);
            this.logger.log(`Submitted ${auction.bids.length} bids to BoG for auction ${auctionId}`);
            return response;
        }
        catch (error) {
            this.logger.error('Failed to submit bids to BoG', error);
            throw new common_1.HttpException('Failed to submit bids to Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async getAuctionResults(auctionId) {
        try {
            const payload = {
                primaryDealerCode: this.primaryDealerCode,
                auctionId,
            };
            const response = await this.simulateBogApiCall('/auctions/results', 'GET', payload);
            await this.createBogLog('AUCTION_RESULTS_REQUEST', payload, response);
            if (response.status === 'SUCCESS' && response.results) {
                await this.processAuctionResults(auctionId, response.results);
            }
            this.logger.log(`Retrieved auction results from BoG for auction ${auctionId}`);
            return response;
        }
        catch (error) {
            this.logger.error('Failed to get auction results from BoG', error);
            throw new common_1.HttpException('Failed to get auction results from Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async submitSettlementInstructions(settlementData) {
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
            await this.createBogLog('SETTLEMENT_INSTRUCTIONS_SUBMIT', payload, response);
            this.logger.log(`Submitted settlement instructions to BoG: ${settlementData.instructions.length} instructions`);
            return response;
        }
        catch (error) {
            this.logger.error('Failed to submit settlement instructions to BoG', error);
            throw new common_1.HttpException('Failed to submit settlement instructions to Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async getMarketData() {
        try {
            const response = await this.simulateBogApiCall('/market/data', 'GET', {
                primaryDealerCode: this.primaryDealerCode,
            });
            await this.createBogLog('MARKET_DATA_REQUEST', {}, response);
            this.logger.log('Retrieved market data from BoG');
            return response;
        }
        catch (error) {
            this.logger.error('Failed to get market data from BoG', error);
            throw new common_1.HttpException('Failed to get market data from Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async submitWeeklyPositionStatement(weekData) {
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
            await this.createBogLog('WEEKLY_POSITION_SUBMIT', payload, response);
            this.logger.log(`Submitted weekly position statement to BoG for week ending ${weekData.weekEndDate}`);
            return response;
        }
        catch (error) {
            this.logger.error('Failed to submit weekly position statement to BoG', error);
            throw new common_1.HttpException('Failed to submit weekly position statement to Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async submitMonthlyComplianceReport(monthData) {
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
            await this.createBogLog('MONTHLY_COMPLIANCE_SUBMIT', payload, response);
            this.logger.log(`Submitted monthly compliance report to BoG for ${monthData.month}/${monthData.year}`);
            return response;
        }
        catch (error) {
            this.logger.error('Failed to submit monthly compliance report to BoG', error);
            throw new common_1.HttpException('Failed to submit monthly compliance report to Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async syncCsdRegistry() {
        try {
            const response = await this.simulateBogApiCall('/csd/sync', 'GET', {
                primaryDealerCode: this.primaryDealerCode,
            });
            await this.createBogLog('CSD_REGISTRY_SYNC', {}, response);
            if (response.status === 'SUCCESS' && response.registrations) {
                await this.updateLocalRegistry(response.registrations);
            }
            this.logger.log('Synced CSD registry with BoG');
            return response;
        }
        catch (error) {
            this.logger.error('Failed to sync CSD registry with BoG', error);
            throw new common_1.HttpException('Failed to sync CSD registry with Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async validateInvestor(investorData) {
        try {
            const payload = {
                primaryDealerCode: this.primaryDealerCode,
                investorId: investorData.investorId,
                ghanaCardNumber: investorData.ghanaCardNumber,
                tinNumber: investorData.tinNumber,
            };
            const response = await this.simulateBogApiCall('/investors/validate', 'POST', payload);
            await this.createBogLog('INVESTOR_VALIDATION', payload, response);
            this.logger.log(`Validated investor ${investorData.investorId} with BoG`);
            return response;
        }
        catch (error) {
            this.logger.error('Failed to validate investor with BoG', error);
            throw new common_1.HttpException('Failed to validate investor with Bank of Ghana', common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async simulateBogApiCall(endpoint, method, data) {
        await new Promise(resolve => setTimeout(resolve, 1000));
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
    async createBogLog(operation, requestData, responseData) {
        this.logger.log(`BoG API Operation: ${operation}`, {
            request: requestData,
            response: responseData,
        });
    }
    async processAuctionResults(auctionId, results) {
        await this.prisma.auction.update({
            where: { id: auctionId },
            data: {
                cutoffYield: results.cutoffYield,
                weightedAvgYield: results.weightedAvgYield,
                status: 'SETTLED',
            },
        });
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
    async updateLocalRegistry(registrations) {
        for (const registration of registrations) {
            const existingHolding = await this.prisma.holding.findFirst({
                where: {
                    userId: registration.investorId,
                    securityId: registration.securityId,
                },
            });
            if (existingHolding) {
                await this.prisma.holding.update({
                    where: { id: existingHolding.id },
                    data: {
                        amount: registration.amount,
                        maturityDate: registration.maturityDate,
                    },
                });
            }
            else {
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
        }
        catch (error) {
            return {
                status: 'DISCONNECTED',
                error: error.message,
                timestamp: new Date(),
            };
        }
    }
};
exports.BogService = BogService;
exports.BogService = BogService = BogService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService])
], BogService);
//# sourceMappingURL=bog.service.js.map