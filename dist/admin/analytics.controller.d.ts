import { AdminService } from './admin.service';
export declare class AdminAnalyticsController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getDashboard(period?: '7d' | '30d' | '90d' | '1y'): Promise<{
        totalUsers: number;
        activeUsers: number;
        newUsers: number;
        totalAuctions: number;
        openAuctions: number;
        settledAuctions: number;
        totalTransactions: number;
        totalVolume: number;
        period: "30d" | "7d" | "90d" | "1y" | undefined;
    }>;
    getUserMetrics(period?: '7d' | '30d' | '90d' | '1y'): Promise<{
        dailyGrowth: {
            total: number;
            active: number;
            pending: number;
            date: string;
        }[];
        roleDistribution: {
            role: string;
            count: number;
        }[];
        totalNewUsers: number;
        period: "30d" | "7d" | "90d" | "1y" | undefined;
    }>;
    getAuctionVolume(period?: '7d' | '30d' | '90d' | '1y'): Promise<{
        volumeTrend: {
            date: string;
            auctionId: string;
            securityName: string;
            totalBids: number;
            totalAmount: number;
            status: import(".prisma/client").$Enums.AuctionStatus;
        }[];
        totalVolume: number;
        totalBids: number;
        totalAuctions: number;
        period: "30d" | "7d" | "90d" | "1y" | undefined;
    }>;
    getAuctionMetrics(auctionId: string): Promise<{
        auction: {
            id: string;
            security: {
                id: string;
                createdAt: Date;
                name: string;
                type: import(".prisma/client").$Enums.SecurityType;
                updatedAt: Date;
                code: string;
                issueDate: Date;
                maturityDate: Date;
                couponRate: number | null;
                faceValue: number;
                minDenomination: number;
                isActive: boolean;
                creditRating: string | null;
                haircutPercent: number | null;
                issuerName: string | null;
                repoRate: number | null;
                sector: string | null;
                prospectusUrl: string | null;
            };
            status: import(".prisma/client").$Enums.AuctionStatus;
            auctionDate: Date;
            settlementDate: Date;
            createdAt: Date;
        };
        bidAnalysis: {
            totalBids: number;
            totalAmount: number;
            averageBid: number;
            competitiveBids: number;
            nonCompetitiveBids: number;
        };
        participantAnalysis: {
            totalParticipants: number;
            topParticipants: any[];
            roleDistribution: any;
        };
    }>;
}
