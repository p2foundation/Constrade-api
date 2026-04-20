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
export declare class SettlementService {
    private prisma;
    private emailService;
    private readonly logger;
    private readonly bankDetails;
    private readonly settlementTimeline;
    constructor(prisma: PrismaService, emailService: EmailService);
    getSettlementBankDetails(): SettlementBankDetails;
    getSettlementTimeline(): SettlementTimeline[];
    getUserPendingSettlements(userId: string): Promise<{
        id: string;
        securityName: string;
        securityCode: string;
        securityType: import(".prisma/client").$Enums.SecurityType;
        allocatedAmount: number;
        clearingYield: number;
        settlementDate: Date;
        auctionDate: Date;
        status: string;
        contractId: string | null;
        contractNumber: string | null;
        settlementInstruction: {
            id: string;
            reference: string;
            status: string;
            cashAmount: number;
        } | null;
        bankDetails: SettlementBankDetails;
    }[]>;
    getAllPendingSettlements(page?: number, limit?: number): Promise<{
        settlements: {
            id: string;
            user: {
                id: string;
                name: string;
                email: string;
                accountType: import(".prisma/client").$Enums.AccountType;
                organization: string | null;
            };
            securityName: string;
            securityCode: string;
            allocatedAmount: number;
            clearingYield: number;
            settlementDate: Date;
            auctionDate: Date;
            status: string;
            contractId: string | null;
            contractNumber: string | null;
            settlementInstruction: {
                reference: string;
                status: string;
                cashAmount: number;
            } | null;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    confirmSettlement(allotmentId: string, paymentReference: string): Promise<{
        message: string;
        allotmentId: string;
        paymentReference: string;
    }>;
    distributeContractNotes(auctionId: string): Promise<{
        sent: number;
        failed: number;
        errors: string[];
    }>;
    getAuctionSettlementSummary(auctionId: string): Promise<{
        auction: {
            id: string;
            auctionCode: string | null;
            securityName: string;
            securityCode: string;
            auctionDate: Date;
            settlementDate: Date;
            cutoffYield: number | null;
            weightedAvgYield: number | null;
        };
        summary: {
            totalAllotments: number;
            totalAllocated: number;
            settledCount: number;
            settledAmount: number;
            pendingCount: number;
            pendingAmount: number;
            contractsGenerated: number;
            contractsEmailed: number;
        };
        allotments: {
            id: string;
            user: {
                name: string;
                email: string;
                accountType: import(".prisma/client").$Enums.AccountType;
            };
            allocatedAmount: number;
            clearingYield: number;
            status: string;
            contractGenerated: boolean;
            contractEmailed: boolean;
            settlementStatus: string;
        }[];
        bankDetails: SettlementBankDetails;
        timeline: SettlementTimeline[];
    }>;
}
