import { PrismaService } from '../prisma/prisma.service';
export declare class TradingStatsService {
    private prisma;
    constructor(prisma: PrismaService);
    getTradingStats(): Promise<{
        totalTreasuryBillVolume: number;
        activeTreasuryBillAuctions: number;
        treasuryBillYield: number;
        totalGovernmentBondVolume: number;
        activeGovernmentBondAuctions: number;
        governmentBondYield: number;
        activeRepoPositions: number;
        totalRepoExposure: number;
        averageRepoRate: number;
        activeBondIssues: number;
        totalBondVolume: number;
        averageBondYield: number;
        totalTrades: number;
        totalValue: number;
        marketParticipants: number;
    }>;
    getTreasuryBills(options: {
        status?: string;
        search?: string;
        page: number;
        limit: number;
    }): Promise<{
        auctions: {
            id: string;
            securityCode: string;
            securityName: string;
            auctionDate: Date;
            settlementDate: Date;
            status: import(".prisma/client").$Enums.AuctionStatus;
            totalBids: number;
            totalAmount: number;
            minBidAmount: number;
            maxBidAmount: number | null;
            cutoffYield: number | null;
            weightedAvgYield: number | null;
            coverRatio: number;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    getGovernmentBonds(options: {
        status?: string;
        search?: string;
        page: number;
        limit: number;
    }): Promise<{
        auctions: {
            id: string;
            securityCode: string;
            securityName: string;
            auctionDate: Date;
            settlementDate: Date;
            status: import(".prisma/client").$Enums.AuctionStatus;
            totalBids: number;
            totalAmount: number;
            minBidAmount: number;
            maxBidAmount: number | null;
            cutoffYield: number | null;
            weightedAvgYield: number | null;
            coverRatio: number;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    getRepoAgreements(options: {
        status?: string;
        search?: string;
        page: number;
        limit: number;
    }): Promise<{
        repoAgreements: {
            id: string;
            agreementNumber: string;
            borrowerName: string;
            lenderName: string;
            securityCode: string;
            principalAmount: number;
            repoRate: number;
            haircutPercent: number;
            collateralValue: number;
            startDate: Date;
            maturityDate: Date;
            term: import(".prisma/client").$Enums.RepoTerm;
            status: import(".prisma/client").$Enums.RepoStatus;
            accruedInterest: number;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    getCorporateBondIssues(options: {
        status?: string;
        search?: string;
        page: number;
        limit: number;
    }): Promise<{
        bondIssues: {
            id: string;
            securityCode: string;
            issuerName: string;
            issuerSector: string;
            issueSize: number;
            issuePrice: number;
            couponType: import(".prisma/client").$Enums.BondCouponType;
            couponRate: number | null;
            frequency: string | null;
            moodysRating: import(".prisma/client").$Enums.BondRating | null;
            spRating: import(".prisma/client").$Enums.BondRating | null;
            fitchRating: import(".prisma/client").$Enums.BondRating | null;
            localRating: import(".prisma/client").$Enums.BondRating | null;
            announcementDate: Date;
            bookbuildingStart: Date | null;
            bookbuildingEnd: Date | null;
            pricingDate: Date | null;
            allocationDate: Date | null;
            listingDate: Date | null;
            status: import(".prisma/client").$Enums.CorporateBondStatus;
            isinCode: string | null;
            listingVenue: string | null;
            prospectusUrl: string | null;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
}
