import { PrismaService } from '../prisma/prisma.service';
import { CreateSecurityDto } from './dto/create-security.dto';
import { UpdateSecurityDto } from './dto/update-security.dto';
import { SecurityType } from '@prisma/client';
export declare class SecuritiesService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    createSecurity(createSecurityDto: CreateSecurityDto): Promise<{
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
    }>;
    getAllSecurities(): Promise<({
        _count: {
            holdings: number;
            auctions: number;
        };
        auctions: {
            id: string;
            status: import(".prisma/client").$Enums.AuctionStatus;
            auctionDate: Date;
            cutoffYield: number | null;
        }[];
    } & {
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
    })[]>;
    getSecurityById(id: string): Promise<{
        holdings: ({
            user: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            updatedAt: Date;
            securityId: string;
            amount: number;
            maturityDate: Date;
            couponRate: number | null;
            isMatured: boolean;
            purchaseDate: Date;
            nextCouponDate: Date | null;
            isRedeemed: boolean;
        })[];
        auctions: ({
            bids: {
                id: string;
                status: string;
                amount: number;
                yield: number | null;
            }[];
        } & {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.AuctionStatus;
            updatedAt: Date;
            auctionCode: string | null;
            securityId: string;
            announcementDate: Date | null;
            biddingOpenDate: Date | null;
            biddingCloseDate: Date | null;
            targetAmount: number;
            auctionDate: Date;
            settlementDate: Date;
            minBidAmount: number;
            maxBidAmount: number | null;
            notes: string | null;
            totalBids: number;
            totalAmount: number;
            cutoffYield: number | null;
            cutoffPrice: number | null;
            weightedAvgYield: number | null;
        })[];
    } & {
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
    }>;
    updateSecurity(id: string, updateSecurityDto: UpdateSecurityDto): Promise<{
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
    }>;
    deactivateSecurity(id: string): Promise<{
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
    }>;
    getSecuritiesByType(type: SecurityType): Promise<{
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
    }[]>;
    getTreasuryBills(): Promise<{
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
    }[]>;
    getTreasuryBonds(): Promise<{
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
    }[]>;
    getMarketStats(): Promise<{
        totalSecurities: number;
        activeAuctions: number;
        totalHoldings: number;
        totalMarketValue: number;
        averageYield: number;
    }>;
    getYieldCurve(): Promise<{
        securityCode: string;
        type: import(".prisma/client").$Enums.SecurityType;
        tenorDays: number;
        tenorYears: string;
        yield: number | null;
        settlementDate: Date;
    }[]>;
    searchSecurities(query: string): Promise<({
        auctions: {
            id: string;
            status: import(".prisma/client").$Enums.AuctionStatus;
            auctionDate: Date;
            cutoffYield: number | null;
        }[];
    } & {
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
    })[]>;
    getSecurityPerformance(id: string): Promise<{
        securityId: string;
        code: string;
        name: string;
        type: import(".prisma/client").$Enums.SecurityType;
        performance: {
            auctionDate: Date;
            settlementDate: Date;
            yield: number | null;
            price: number | null;
        }[];
    }>;
    createSampleSecurities(): Promise<{
        message: string;
    }>;
}
