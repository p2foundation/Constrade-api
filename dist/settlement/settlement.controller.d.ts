import { SettlementService } from './settlement.service';
export declare class SettlementController {
    private readonly settlementService;
    constructor(settlementService: SettlementService);
    getBankDetails(): import("./settlement.service").SettlementBankDetails;
    getTimeline(): import("./settlement.service").SettlementTimeline[];
    getMySettlements(userId: string): Promise<{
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
        bankDetails: import("./settlement.service").SettlementBankDetails;
    }[]>;
    getAllPendingSettlements(page?: string, limit?: string): Promise<{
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
    confirmSettlement(allotmentId: string, body: {
        paymentReference: string;
    }): Promise<{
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
        bankDetails: import("./settlement.service").SettlementBankDetails;
        timeline: import("./settlement.service").SettlementTimeline[];
    }>;
}
