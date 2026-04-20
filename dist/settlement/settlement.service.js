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
var SettlementService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettlementService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
let SettlementService = SettlementService_1 = class SettlementService {
    prisma;
    emailService;
    logger = new common_1.Logger(SettlementService_1.name);
    bankDetails = {
        bankName: 'Zenith Bank Ghana',
        swiftCode: 'ZEBLGHAC',
        accountName: 'Constant Capital - Collection Account Tbills',
        accountNumber: '6010109500',
        branch: 'Head Office',
        contactEmail: 'trading@constantcap.com.gh',
        contactPhone: ['0302500386', '0244836183', '0500793944'],
    };
    settlementTimeline = [
        { activity: 'Tendering of Orders', timeline: 'Order book opens on Thursdays and closes on Fridays at 10:00 AM. Amendment of order ends at 11:00 AM on Friday.' },
        { activity: 'Contract Note', timeline: 'Contract notes will be sent to Trustees and Fund Managers, at the latest Sunday evening.' },
        { activity: 'Settlement of Trades', timeline: 'Transfer of funds should be credited to Constant Capital\'s collection account by Monday 9:00 or at the latest by 10:00 AM on Monday.' },
        { activity: 'Proof of Settlement', timeline: 'Proof of settlement should be sent through email: trading@constantcap.com.gh' },
    ];
    constructor(prisma, emailService) {
        this.prisma = prisma;
        this.emailService = emailService;
    }
    getSettlementBankDetails() {
        return this.bankDetails;
    }
    getSettlementTimeline() {
        return this.settlementTimeline;
    }
    async getUserPendingSettlements(userId) {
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
    async confirmSettlement(allotmentId, paymentReference) {
        const allotment = await this.prisma.allotment.findUnique({
            where: { id: allotmentId },
            include: {
                user: true,
                auction: { include: { security: true } },
                settlementInstruction: true,
            },
        });
        if (!allotment) {
            throw new common_1.NotFoundException('Allotment not found');
        }
        await this.prisma.allotment.update({
            where: { id: allotmentId },
            data: { status: 'SETTLED' },
        });
        if (allotment.settlementInstruction) {
            await this.prisma.settlementInstruction.update({
                where: { id: allotment.settlementInstruction.id },
                data: {
                    status: 'CONFIRMED',
                    confirmedAt: new Date(),
                },
            });
        }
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
    async distributeContractNotes(auctionId) {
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
        const results = { sent: 0, failed: 0, errors: [] };
        for (const allotment of allotments) {
            try {
                if (!allotment.contract) {
                    results.errors.push(`No contract for allotment ${allotment.id}`);
                    results.failed++;
                    continue;
                }
                await this.emailService.sendContractNoteWithSettlement(allotment.user.email, allotment.user.firstName || 'Valued Customer', {
                    contractNumber: allotment.contract.contractNumber,
                    securityName: allotment.auction.security.name,
                    securityCode: allotment.auction.security.code,
                    amount: allotment.allocatedAmount,
                    yield: allotment.clearingYield,
                    settlementDate: allotment.settlementDate,
                    maturityDate: allotment.auction.security.maturityDate,
                    contractId: allotment.contract.id,
                }, allotment.user.id);
                results.sent++;
                this.logger.log(`Contract note sent to ${allotment.user.email} for allotment ${allotment.id}`);
            }
            catch (error) {
                results.failed++;
                results.errors.push(`${allotment.user.email}: ${error.message}`);
                this.logger.error(`Failed to send contract note to ${allotment.user.email}:`, error);
            }
        }
        this.logger.log(`Contract note distribution for auction ${auctionId}: ${results.sent} sent, ${results.failed} failed`);
        return results;
    }
    async getAuctionSettlementSummary(auctionId) {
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
            throw new common_1.NotFoundException('Auction not found');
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
};
exports.SettlementService = SettlementService;
exports.SettlementService = SettlementService = SettlementService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], SettlementService);
//# sourceMappingURL=settlement.service.js.map