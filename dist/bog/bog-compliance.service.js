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
var BogComplianceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BogComplianceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bog_service_1 = require("./bog.service");
const notification_service_1 = require("../notification/notification.service");
const contracts_service_1 = require("../admin/contracts/contracts.service");
const client_1 = require("@prisma/client");
const audit_service_1 = require("../common/services/audit.service");
let BogComplianceService = BogComplianceService_1 = class BogComplianceService {
    prisma;
    bogService;
    notificationService;
    contractsService;
    auditService;
    logger = new common_1.Logger(BogComplianceService_1.name);
    pdCode = process.env.PRIMARY_DEALER_CODE || 'PD-CONST-001';
    constructor(prisma, bogService, notificationService, contractsService, auditService) {
        this.prisma = prisma;
        this.bogService = bogService;
        this.notificationService = notificationService;
        this.contractsService = contractsService;
        this.auditService = auditService;
    }
    async captureClientOrder(userId, dto) {
        const startTime = Date.now();
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { bankAccounts: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (!user.isKycVerified) {
            throw new common_1.BadRequestException('KYC verification required before placing orders');
        }
        if (!user.csdAccountNumber || user.csdAccountStatus !== 'ACTIVE') {
            throw new common_1.BadRequestException('Active CSD account required. Please complete CSD registration.');
        }
        if (user.csdAccountNumber !== dto.csdAccountNumber) {
            throw new common_1.BadRequestException('CSD account number mismatch');
        }
        const auction = await this.prisma.auction.findUnique({
            where: { id: dto.auctionId },
            include: { security: true },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
        if (auction.status !== 'OPEN') {
            throw new common_1.BadRequestException('Auction is not open for bidding');
        }
        if (dto.amount < auction.minBidAmount) {
            throw new common_1.BadRequestException(`Minimum bid amount is GHS ${auction.minBidAmount}`);
        }
        if (auction.maxBidAmount && dto.amount > auction.maxBidAmount) {
            throw new common_1.BadRequestException(`Maximum bid amount is GHS ${auction.maxBidAmount}`);
        }
        if (dto.bidType === client_1.BidType.COMPETITIVE && !dto.yield) {
            throw new common_1.BadRequestException('Yield is required for competitive bids');
        }
        const fundsCheck = await this.checkFundsAvailability(userId, dto.amount);
        if (!fundsCheck.sufficient) {
            throw new common_1.BadRequestException(`Insufficient funds. Required: GHS ${dto.amount}, Available: GHS ${fundsCheck.available}`);
        }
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
        if (dto.autoEarmarkFunds) {
            await this.earmarkFunds(userId, dto.amount, bid.earmarkReference);
        }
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
        await this.notificationService.sendBidConfirmationNotification(bid);
        this.logger.log(`Client order captured: User ${userId}, Bid ${bid.id}, Amount GHS ${dto.amount}`);
        return {
            bidId: bid.id,
            status: 'CAPTURED',
            earmarked: bid.fundsEarmarked,
            earmarkReference: bid.earmarkReference,
            message: 'Order captured successfully. Funds earmarked for settlement.',
        };
    }
    async createPdSubmission(dto) {
        const startTime = Date.now();
        const auction = await this.prisma.auction.findUnique({
            where: { id: dto.auctionId },
            include: { security: true, bids: true },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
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
            throw new common_1.BadRequestException('Some bids are invalid or already submitted');
        }
        const totalAmount = bids.reduce((sum, bid) => sum + bid.amount, 0);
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
        await this.prisma.bid.updateMany({
            where: { id: { in: bidIds } },
            data: { pdSubmissionId: pdSubmission.id },
        });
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
        const bogResponse = await this.bogService.submitBids(dto.auctionId);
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
        this.logger.log(`PD submission created: ${dto.omnibusReference}, ${bids.length} bids, GHS ${totalAmount}`);
        return {
            pdSubmissionId: pdSubmission.id,
            omnibusReference: dto.omnibusReference,
            bidCount: bids.length,
            totalAmount,
            status: 'SUBMITTED',
            bogRequestId: bogResponse.requestId,
        };
    }
    async processAuctionResult(dto) {
        const startTime = Date.now();
        const auction = await this.prisma.auction.findUnique({
            where: { id: dto.auctionId },
            include: {
                security: true,
                pdSubmissions: { include: { bids: { include: { user: true } } } },
            },
        });
        if (!auction) {
            throw new common_1.NotFoundException('Auction not found');
        }
        await this.prisma.auction.update({
            where: { id: dto.auctionId },
            data: {
                status: 'SETTLED',
                cutoffYield: dto.cutoffYield,
                weightedAvgYield: dto.weightedAvgYield,
            },
        });
        for (const pdAlloc of dto.pdAllocations) {
            const pdSubmission = await this.prisma.pdSubmission.findUnique({
                where: { omnibusReference: pdAlloc.omnibusReference },
                include: { bids: { include: { user: true } } },
            });
            if (!pdSubmission) {
                this.logger.warn(`PD submission not found: ${pdAlloc.omnibusReference}`);
                continue;
            }
            await this.prisma.pdSubmission.update({
                where: { id: pdSubmission.id },
                data: {
                    status: 'CONFIRMED',
                    confirmedAt: new Date(),
                },
            });
            const totalRequested = pdSubmission.bids.reduce((sum, b) => sum + b.amount, 0);
            const allocationRatio = pdAlloc.allocatedAmount / totalRequested;
            for (const bid of pdSubmission.bids) {
                const allocatedAmount = bid.type === client_1.BidType.NON_COMPETITIVE
                    ? bid.amount
                    : Math.floor(bid.amount * allocationRatio);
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
                await this.prisma.bid.update({
                    where: { id: bid.id },
                    data: {
                        status: allocatedAmount > 0 ? 'ALLOCATED' : 'REJECTED',
                        isWinning: allocatedAmount > 0,
                        allocatedAmount,
                        allocatedYield: pdAlloc.clearingYield,
                    },
                });
                if (allocatedAmount > 0) {
                    await this.notificationService.sendBidWonNotification(bid, allocatedAmount, pdAlloc.clearingYield);
                    try {
                        await this.contractsService.generateAllocationContract(allotment.id);
                        this.logger.log(`Allocation contract generated for allotment ${allotment.id}`);
                    }
                    catch (error) {
                        this.logger.error(`Failed to generate allocation contract for ${allotment.id}:`, error);
                    }
                    await this.auditService.logAllocationOperation(bid.userId, audit_service_1.AuditAction.ALLOCATION_CREATE, allotment.id, {
                        bidId: bid.id,
                        auctionId: dto.auctionId,
                        allocatedAmount,
                        clearingYield: pdAlloc.clearingYield,
                        metadata: {
                            pdCode: pdAlloc.pdCode,
                            omnibusReference: pdAlloc.omnibusReference,
                        },
                    });
                }
                else {
                    await this.notificationService.sendBidLostNotification(bid);
                }
                this.logger.log(`Allotment created: User ${bid.userId}, Amount GHS ${allocatedAmount}`);
            }
        }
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
    async generateSettlementInstructions(dto) {
        const instructions = [];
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
            const paymentReady = allotment.bid?.status === 'PAID' || allotment.bid?.fundsEarmarked;
            if (!paymentReady) {
                this.logger.warn(`Settlement blocked – payment not confirmed | allotmentId=${item.allotmentId} bidStatus=${allotment.bid?.status}`);
                continue;
            }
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
            await this.prisma.allotment.update({
                where: { id: item.allotmentId },
                data: { csdBatchId: dto.csdBatchId },
            });
            await this.auditService.logSettlementOperation(allotment.userId, audit_service_1.AuditAction.SETTLEMENT_CREATE, instruction.id, {
                batchId: dto.csdBatchId,
                amount: instruction.amount,
                status: 'PENDING',
                metadata: {
                    csdAccountNumber: instruction.csdAccountNumber,
                    securityCode: instruction.securityCode,
                    settlementDate: instruction.settlementDate.toISOString(),
                },
            });
        }
        this.logger.log(`Settlement instructions generated: Batch ${dto.csdBatchId}, ${instructions.length} instructions`);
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
    async generateCsdSettlementFile(csdBatchId) {
        const instructions = await this.prisma.settlementInstruction.findMany({
            where: { csdBatchId, status: 'PENDING' },
            include: { user: true },
        });
        const header = 'settlement_id,csd_account,instrument_id,quantity,cash_amount,settle_date,participant_id,reference\n';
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
        this.logger.log(`CSD settlement file generated: Batch ${csdBatchId}, ${instructions.length} rows`);
        return csv;
    }
    async confirmSettlement(settlementId) {
        const instruction = await this.prisma.settlementInstruction.findUnique({
            where: { id: settlementId },
            include: { allotment: { include: { auction: { include: { security: true } } } } },
        });
        if (!instruction) {
            throw new common_1.NotFoundException('Settlement instruction not found');
        }
        await this.prisma.settlementInstruction.update({
            where: { id: settlementId },
            data: {
                status: 'CONFIRMED',
                confirmedAt: new Date(),
            },
        });
        await this.prisma.allotment.update({
            where: { id: instruction.allotmentId },
            data: { status: 'SETTLED' },
        });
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
        await this.releaseEarmarkedFunds(instruction.userId, instruction.cashAmount);
        await this.auditService.logSettlementOperation(instruction.userId, audit_service_1.AuditAction.SETTLEMENT_CONFIRM, settlementId, {
            amount: instruction.amount,
            status: 'CONFIRMED',
            metadata: {
                holdingId: holding.id,
                securityId: holding.securityId,
                maturityDate: holding.maturityDate.toISOString(),
            },
        });
        this.logger.log(`Settlement confirmed: ${settlementId}`);
        return {
            settlementId,
            status: 'CONFIRMED',
            message: 'Settlement confirmed and holding created',
        };
    }
    async checkFundsAvailability(userId, amount) {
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
    async earmarkFunds(userId, amount, reference) {
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                fundsStatus: 'EARMARKED',
                earmarkedAmount: { increment: amount },
            },
        });
        this.logger.log(`Funds earmarked: User ${userId}, Amount GHS ${amount}, Ref ${reference}`);
    }
    async releaseEarmarkedFunds(userId, amount) {
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                earmarkedAmount: { decrement: amount },
            },
        });
        this.logger.log(`Funds released: User ${userId}, Amount GHS ${amount}`);
    }
    async createBogApiLog(data) {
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
};
exports.BogComplianceService = BogComplianceService;
exports.BogComplianceService = BogComplianceService = BogComplianceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        bog_service_1.BogService,
        notification_service_1.NotificationService,
        contracts_service_1.ContractsService,
        audit_service_1.AuditService])
], BogComplianceService);
//# sourceMappingURL=bog-compliance.service.js.map