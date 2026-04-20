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
var ContractsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContractsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const email_service_1 = require("../../email/email.service");
const contracts_dto_1 = require("./dto/contracts.dto");
const PDFDocument = require('pdfkit');
let ContractsService = ContractsService_1 = class ContractsService {
    prisma;
    emailService;
    logger = new common_1.Logger(ContractsService_1.name);
    constructor(prisma, emailService) {
        this.prisma = prisma;
        this.emailService = emailService;
    }
    async generateAllocationContract(allotmentId) {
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
            const contract = await this.prisma.contract.create({
                data: {
                    contractNumber,
                    contractType: 'ALLOCATION_NOTICE',
                    entityType: 'ALLOTMENT',
                    entityId: allotment.id,
                    userId: allotment.userId,
                    contractData: contractData,
                    pdfGenerated: false,
                    emailSent: false,
                },
            });
            await this.prisma.allotment.update({
                where: { id: allotmentId },
                data: {
                    contractId: contract.id,
                    contractGeneratedAt: new Date(),
                },
            });
            const pdfBuffer = await this.generateContractPDF({
                id: contract.id,
                contractType: contract.contractType,
                contractData,
            });
            const pdfUrl = `/api/v1/contracts/${contract.id}/pdf`;
            await this.prisma.contract.update({
                where: { id: contract.id },
                data: {
                    pdfUrl,
                    pdfGenerated: true,
                },
            });
            await this.emailService.sendAllocationNoticeEmail(allotment.user.email, allotment.user.firstName || 'Valued Customer', allotment.auction.security.name, allotment.allocatedAmount, allotment.clearingYield || 0, allotment.settlementDate, contract.id, allotment.user.id);
            await this.prisma.contract.update({
                where: { id: contract.id },
                data: {
                    emailSent: true,
                    emailSentAt: new Date(),
                },
            });
            this.logger.log(`Allocation contract generated: ${contract.id} for allotment ${allotmentId}`);
            return contract;
        }
        catch (error) {
            this.logger.error(`Failed to generate allocation contract for ${allotmentId}:`, error);
            throw error;
        }
    }
    async generateTradeContract(tradeId, side) {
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
            const contract = await this.prisma.contract.create({
                data: {
                    contractNumber,
                    contractType: 'TRADE_CONFIRMATION',
                    entityType: 'TRADE',
                    entityId: trade.id,
                    userId: user.id,
                    contractData: contractData,
                    pdfGenerated: false,
                    emailSent: false,
                },
            });
            const updateData = {};
            if (side === 'BUY') {
                updateData.buyerContractId = contract.id;
                updateData.buyerContractGeneratedAt = new Date();
            }
            else {
                updateData.sellerContractId = contract.id;
                updateData.sellerContractGeneratedAt = new Date();
            }
            await this.prisma.trade.update({
                where: { id: tradeId },
                data: updateData,
            });
            const pdfBuffer = await this.generateContractPDF({
                id: contract.id,
                contractType: contract.contractType,
                contractData,
            });
            const pdfUrl = `/api/v1/contracts/${contract.id}/pdf`;
            await this.prisma.contract.update({
                where: { id: contract.id },
                data: {
                    pdfUrl,
                    pdfGenerated: true,
                },
            });
            await this.emailService.sendTradeConfirmationEmail(user.email, user.firstName || 'Valued Customer', trade.security.name, trade.quantity, trade.price, trade.amount, trade.tradeNumber, side, contract.id, user.id);
            await this.prisma.contract.update({
                where: { id: contract.id },
                data: {
                    emailSent: true,
                    emailSentAt: new Date(),
                },
            });
            this.logger.log(`Trade contract generated: ${contract.id} for trade ${tradeId} (${side})`);
            return contract;
        }
        catch (error) {
            this.logger.error(`Failed to generate trade contract for ${tradeId} (${side}):`, error);
            throw error;
        }
    }
    async generateBidConfirmationContract(bidId) {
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
            const contract = await this.prisma.contract.create({
                data: {
                    contractNumber,
                    contractType: 'BID_CONFIRMATION',
                    entityType: 'BID',
                    entityId: bid.id,
                    userId: bid.userId,
                    contractData: contractData,
                    pdfGenerated: false,
                    emailSent: false,
                },
            });
            const pdfBuffer = await this.generateContractPDF({
                id: contract.id,
                contractType: contract.contractType,
                contractData,
            });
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
        }
        catch (error) {
            this.logger.error(`Failed to generate bid confirmation contract for ${bidId}:`, error);
            throw error;
        }
    }
    async generateContract(generateContractDto) {
        try {
            switch (generateContractDto.contractType) {
                case contracts_dto_1.ContractType.ALLOCATION_NOTICE:
                    return this.generateAllocationContract(generateContractDto.transactionId);
                case contracts_dto_1.ContractType.TRADE_CONFIRMATION:
                    return this.generateTradeContract(generateContractDto.transactionId, 'BUY');
                case contracts_dto_1.ContractType.BID_CONFIRMATION:
                    return this.generateBidConfirmationContract(generateContractDto.transactionId);
                default:
                    throw new Error('Unsupported contract type');
            }
        }
        catch (error) {
            this.logger.error('Failed to generate contract:', error);
            throw error;
        }
    }
    async getTransactionContract(transactionId) {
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
    async getUserContracts(userId, page = 1, limit = 20) {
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
    async getContractById(contractId, userId) {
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
        if (userId && contract.userId !== userId) {
            throw new Error('Unauthorized access to contract');
        }
        return contract;
    }
    async generateTransactionReport(reportDto) {
        try {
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
            const pdfBuffer = await this.generateTransactionReportPDF(reportData);
            return {
                reportData,
                pdfBuffer,
                generatedAt: new Date()
            };
        }
        catch (error) {
            this.logger.error('Failed to generate transaction report:', error);
            throw error;
        }
    }
    async generateComplianceReport(params) {
        try {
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
            const complianceData = {
                period: {
                    start: params.startDate || 'All time',
                    end: params.endDate || 'Present'
                },
                summary: {
                    totalTransactions: transactions.length,
                    highRiskTransactions: transactions.filter(tx => tx.riskLevel === 'HIGH').length,
                    suspiciousActivities: transactions.filter(tx => tx.complianceFlags && tx.complianceFlags.length > 0).length,
                    usersWithIssues: new Set(transactions
                        .filter(tx => tx.riskLevel === 'HIGH' || (tx.complianceFlags && tx.complianceFlags.length > 0))
                        .map(tx => tx.userId)).size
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
                }, {}),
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
            const pdfBuffer = await this.generateComplianceReportPDF(complianceData);
            return {
                complianceData,
                pdfBuffer,
                generatedAt: new Date()
            };
        }
        catch (error) {
            this.logger.error('Failed to generate compliance report:', error);
            throw error;
        }
    }
    async generateBatchContracts(transactionIds, contractType) {
        const results = {
            successful: 0,
            failed: 0,
            errors: []
        };
        for (const transactionId of transactionIds) {
            try {
                await this.generateContract({
                    transactionId,
                    contractType
                });
                results.successful++;
            }
            catch (error) {
                results.failed++;
                results.errors.push(`Transaction ${transactionId}: ${error.message}`);
            }
        }
        return results;
    }
    async generateAuctionAllocationContracts(auctionId) {
        const results = {
            successful: 0,
            failed: 0,
            errors: [],
        };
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
            }
            catch (error) {
                results.failed++;
                results.errors.push(`Allotment ${allotment.id}: ${error.message}`);
                this.logger.error(`Failed to generate contract for allotment ${allotment.id}:`, error);
            }
        }
        this.logger.log(`Auction contract generation complete: ${results.successful} successful, ${results.failed} failed`);
        return results;
    }
    async downloadContractPDF(contractId) {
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
            const pdfBuffer = await this.generateContractPDF({
                id: contract.id,
                contractType: contract.contractType,
                contractData: contract.contractData,
                contractNumber: contract.contractNumber,
            });
            return pdfBuffer;
        }
        catch (error) {
            this.logger.error('Failed to download contract PDF:', error);
            throw error;
        }
    }
    async generateBidConfirmation(transaction) {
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
    async generateTradeConfirmation(transaction) {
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
    async generateAllocationNotice(transaction) {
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
    async generateSettlementAgreement(transaction) {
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
    async generateContractPDF(contract) {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({ size: 'A4', margin: 50 });
                const chunks = [];
                doc.on('data', (chunk) => chunks.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(chunks)));
                doc.on('error', reject);
                const data = contract.contractData || {};
                const contractType = contract.contractType || 'CONTRACT';
                const now = new Date();
                doc.rect(0, 0, doc.page.width, 80).fill('#f97316');
                doc.fontSize(22).fillColor('#ffffff').font('Helvetica-Bold')
                    .text('CONSTANT CAPITAL (GHANA) LIMITED', 50, 20);
                doc.fontSize(10).fillColor('#fff7ed')
                    .text('Licensed Primary Dealer - Broker Dealer | Dealing Member Code: CCGH', 50, 48);
                const typeLabels = {
                    ALLOCATION_NOTICE: 'ALLOCATION NOTICE',
                    TRADE_CONFIRMATION: 'TRADE CONFIRMATION',
                    BID_CONFIRMATION: 'BID CONFIRMATION',
                };
                doc.moveDown(2);
                doc.fontSize(16).fillColor('#1f2937').font('Helvetica-Bold')
                    .text(typeLabels[contractType] || contractType, { align: 'center' });
                doc.moveDown(0.5);
                doc.fontSize(10).fillColor('#6b7280').font('Helvetica')
                    .text(`Contract No: ${contract.id || 'N/A'}`, { align: 'center' });
                doc.text(`Date: ${now.toLocaleDateString('en-GH', { year: 'numeric', month: 'long', day: 'numeric' })}`, { align: 'center' });
                doc.moveDown(1);
                doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke('#e5e7eb');
                doc.moveDown(1);
                if (data.user || data.client) {
                    const user = data.user || data.client || {};
                    doc.fontSize(12).fillColor('#1f2937').font('Helvetica-Bold').text('Client Details');
                    doc.moveDown(0.3);
                    doc.fontSize(10).fillColor('#4b5563').font('Helvetica');
                    if (user.firstName || user.lastName)
                        doc.text(`Name: ${user.firstName || ''} ${user.lastName || ''}`.trim());
                    if (user.email)
                        doc.text(`Email: ${user.email}`);
                    if (user.accountType)
                        doc.text(`Account Type: ${user.accountType}`);
                    doc.moveDown(1);
                }
                doc.fontSize(12).fillColor('#1f2937').font('Helvetica-Bold').text('Security Details');
                doc.moveDown(0.3);
                doc.fontSize(10).fillColor('#4b5563').font('Helvetica');
                const details = [
                    ['Security', data.auction?.title || data.security?.name || data.securityName || 'N/A'],
                    ['Security Type', data.auction?.securityType || data.securityType || 'N/A'],
                    ['Face Value', data.amount || data.allocatedAmount ? `GHS ${Number(data.amount || data.allocatedAmount).toLocaleString()}` : 'N/A'],
                    ['Yield', data.allocatedYield || data.bid?.yield ? `${Number(data.allocatedYield || data.bid?.yield).toFixed(4)}%` : 'N/A'],
                    ['Settlement Date', data.auction?.settlementDate ? new Date(data.auction.settlementDate).toLocaleDateString('en-GH') : 'N/A'],
                    ['Maturity Date', data.auction?.maturityDate ? new Date(data.auction.maturityDate).toLocaleDateString('en-GH') : 'N/A'],
                ];
                const tableTop = doc.y;
                details.forEach(([label, value], i) => {
                    const y = tableTop + i * 22;
                    const bgColor = i % 2 === 0 ? '#f9fafb' : '#ffffff';
                    doc.rect(50, y, doc.page.width - 100, 20).fill(bgColor);
                    doc.fontSize(9).fillColor('#6b7280').font('Helvetica').text(label, 60, y + 5);
                    doc.fontSize(9).fillColor('#1f2937').font('Helvetica-Bold').text(String(value), 300, y + 5);
                });
                doc.y = tableTop + details.length * 22 + 15;
                doc.moveDown(1);
                doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke('#e5e7eb');
                doc.moveDown(1);
                doc.fontSize(12).fillColor('#92400e').font('Helvetica-Bold').text('Settlement Instructions');
                doc.moveDown(0.3);
                const boxY = doc.y;
                doc.rect(50, boxY, doc.page.width - 100, 110).fill('#fef3c7');
                doc.rect(50, boxY, doc.page.width - 100, 110).stroke('#fde68a');
                doc.fontSize(9).fillColor('#92400e').font('Helvetica');
                doc.text('Bank: Zenith Bank Ghana', 65, boxY + 10);
                doc.text('SWIFT Code: ZEBLGHAC', 65, boxY + 24);
                doc.text('Account Name: Constant Capital - Collection Account Tbills', 65, boxY + 38);
                doc.text('Account Number: 6010109500', 65, boxY + 52);
                doc.text('Branch: Head Office', 65, boxY + 66);
                doc.fontSize(9).font('Helvetica-Bold');
                doc.text('Settlement Deadline: Monday 10:00 AM', 65, boxY + 84);
                doc.text('Proof of Payment: trading@constantcap.com.gh', 65, boxY + 96);
                doc.y = boxY + 125;
                const footerY = doc.page.height - 80;
                doc.moveTo(50, footerY).lineTo(doc.page.width - 50, footerY).stroke('#e5e7eb');
                doc.fontSize(8).fillColor('#9ca3af').font('Helvetica');
                doc.text('Constant Capital (Ghana) Limited | #6 Tanbu Link, East Legon, PMB 171, KIA, Accra, Ghana', 50, footerY + 10, { align: 'center' });
                doc.text('Tel: +233 302 500386 / 0244836183 / 0500793944 | Email: trading@constantcap.com.gh', 50, footerY + 22, { align: 'center' });
                doc.text('This is a computer-generated document and does not require a signature.', 50, footerY + 38, { align: 'center' });
                doc.end();
            }
            catch (error) {
                reject(error);
            }
        });
    }
    async generateTransactionReportPDF(reportData) {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({ size: 'A4', margin: 50 });
                const chunks = [];
                doc.on('data', (chunk) => chunks.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(chunks)));
                doc.on('error', reject);
                doc.rect(0, 0, doc.page.width, 60).fill('#f97316');
                doc.fontSize(18).fillColor('#ffffff').font('Helvetica-Bold')
                    .text('TRANSACTION REPORT', 50, 18);
                doc.fontSize(10).fillColor('#fff7ed')
                    .text(`Period: ${reportData.period || 'N/A'}`, 50, 40);
                doc.moveDown(3);
                doc.fontSize(10).fillColor('#4b5563').font('Helvetica');
                if (reportData.summary) {
                    Object.entries(reportData.summary).forEach(([key, value]) => {
                        doc.text(`${key}: ${value}`);
                    });
                }
                doc.moveDown(1);
                doc.fontSize(8).fillColor('#9ca3af')
                    .text(`Generated: ${new Date().toISOString()}`, { align: 'center' });
                doc.end();
            }
            catch (error) {
                reject(error);
            }
        });
    }
    async generateComplianceReportPDF(complianceData) {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({ size: 'A4', margin: 50 });
                const chunks = [];
                doc.on('data', (chunk) => chunks.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(chunks)));
                doc.on('error', reject);
                doc.rect(0, 0, doc.page.width, 60).fill('#1e40af');
                doc.fontSize(18).fillColor('#ffffff').font('Helvetica-Bold')
                    .text('COMPLIANCE REPORT', 50, 18);
                doc.fontSize(10).fillColor('#dbeafe')
                    .text(`Period: ${complianceData.period || 'N/A'}`, 50, 40);
                doc.moveDown(3);
                doc.fontSize(10).fillColor('#4b5563').font('Helvetica');
                if (complianceData.summary) {
                    Object.entries(complianceData.summary).forEach(([key, value]) => {
                        doc.text(`${key}: ${value}`);
                    });
                }
                if (complianceData.riskBreakdown) {
                    doc.moveDown(1);
                    doc.fontSize(12).fillColor('#1f2937').font('Helvetica-Bold').text('Risk Breakdown');
                    doc.moveDown(0.3);
                    doc.fontSize(10).fillColor('#4b5563').font('Helvetica');
                    Object.entries(complianceData.riskBreakdown).forEach(([key, value]) => {
                        doc.text(`${key}: ${value}`);
                    });
                }
                doc.moveDown(1);
                doc.fontSize(8).fillColor('#9ca3af')
                    .text(`Generated: ${new Date().toISOString()}`, { align: 'center' });
                doc.end();
            }
            catch (error) {
                reject(error);
            }
        });
    }
};
exports.ContractsService = ContractsService;
exports.ContractsService = ContractsService = ContractsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], ContractsService);
//# sourceMappingURL=contracts.service.js.map