import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';
export declare class PortfolioService {
    private prisma;
    private notificationService;
    private readonly logger;
    constructor(prisma: PrismaService, notificationService: NotificationService);
    getUserPortfolio(userId: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            isKycVerified: boolean;
        };
        summary: {
            totalValue: number;
            totalReturns: number;
            returnPercentage: number;
            activeInvestments: number;
            upcomingMaturities: number;
        };
        holdings: ({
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
        holdingsByType: Record<string, any[]>;
        recentTransactions: {
            id: string;
            createdAt: Date;
            userId: string;
            description: string | null;
            type: import(".prisma/client").$Enums.TransactionType;
            status: string;
            updatedAt: Date;
            securityId: string | null;
            auctionId: string | null;
            amount: number;
            bidId: string | null;
            reference: string;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            bankAccountId: string | null;
            holdingId: string | null;
            processedAt: Date | null;
            corporateBondAllocationId: string | null;
            repoAgreementId: string | null;
        }[];
        upcomingMaturities: ({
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
    }>;
    getUserHoldings(userId: string): Promise<({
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
    })[]>;
    getHoldingById(holdingId: string, userId: string): Promise<{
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
        transactions: {
            id: string;
            createdAt: Date;
            userId: string;
            description: string | null;
            type: import(".prisma/client").$Enums.TransactionType;
            status: string;
            updatedAt: Date;
            securityId: string | null;
            auctionId: string | null;
            amount: number;
            bidId: string | null;
            reference: string;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            bankAccountId: string | null;
            holdingId: string | null;
            processedAt: Date | null;
            corporateBondAllocationId: string | null;
            repoAgreementId: string | null;
        }[];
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
    }>;
    getUserTransactions(userId: string, limit?: number, offset?: number): Promise<{
        transactions: ({
            bankAccount: {
                id: string;
                bankName: string;
                accountNumber: string;
            } | null;
            security: {
                id: string;
                name: string;
                type: import(".prisma/client").$Enums.SecurityType;
                code: string;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            description: string | null;
            type: import(".prisma/client").$Enums.TransactionType;
            status: string;
            updatedAt: Date;
            securityId: string | null;
            auctionId: string | null;
            amount: number;
            bidId: string | null;
            reference: string;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            bankAccountId: string | null;
            holdingId: string | null;
            processedAt: Date | null;
            corporateBondAllocationId: string | null;
            repoAgreementId: string | null;
        })[];
        total: number;
        hasMore: boolean;
    }>;
    getPortfolioPerformance(userId: string, period?: string): Promise<{
        period: string;
        currentValue: number;
        totalInvested: number;
        performanceData: {
            date: string;
            value: number;
        }[];
    }>;
    getPortfolioAnalytics(userId: string): Promise<{
        assetAllocation: Record<string, {
            value: number;
            percentage: number;
            count: number;
        }>;
        maturityLadder: {
            '0-3M': {
                value: number;
                count: number;
            };
            '3-6M': {
                value: number;
                count: number;
            };
            '6-12M': {
                value: number;
                count: number;
            };
            '1-3Y': {
                value: number;
                count: number;
            };
            '3-5Y': {
                value: number;
                count: number;
            };
            '5Y+': {
                value: number;
                count: number;
            };
        };
        yieldDistribution: {
            securityName: string;
            securityCode: string;
            yield: number;
            value: number;
            maturityDate: Date;
        }[];
        riskAnalysis: {
            concentrationRisk: number;
            durationRisk: number;
            creditRisk: string;
            liquidityRisk: string;
            overallRisk: string;
        };
        summary: {
            totalValue: number;
            totalHoldings: number;
            averageYield: number;
            duration: number;
        };
    }>;
    exportPortfolioStatement(userId: string, format?: string): Promise<{
        format: string;
        data: {
            user: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
                isKycVerified: boolean;
            };
            summary: {
                totalValue: number;
                totalReturns: number;
                returnPercentage: number;
                activeInvestments: number;
                upcomingMaturities: number;
            };
            holdings: ({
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
            holdingsByType: Record<string, any[]>;
            recentTransactions: {
                id: string;
                createdAt: Date;
                userId: string;
                description: string | null;
                type: import(".prisma/client").$Enums.TransactionType;
                status: string;
                updatedAt: Date;
                securityId: string | null;
                auctionId: string | null;
                amount: number;
                bidId: string | null;
                reference: string;
                metadata: import("@prisma/client/runtime/library").JsonValue | null;
                bankAccountId: string | null;
                holdingId: string | null;
                processedAt: Date | null;
                corporateBondAllocationId: string | null;
                repoAgreementId: string | null;
            }[];
            upcomingMaturities: ({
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
        };
        generatedAt: Date;
        fileName: string;
    }>;
    downloadTaxCertificate(userId: string, year: number): Promise<{
        year: number;
        userId: string;
        totalInterest: number;
        taxWithheld: number;
        netInterest: number;
        transactions: ({
            security: {
                name: string;
                type: import(".prisma/client").$Enums.SecurityType;
                code: string;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            description: string | null;
            type: import(".prisma/client").$Enums.TransactionType;
            status: string;
            updatedAt: Date;
            securityId: string | null;
            auctionId: string | null;
            amount: number;
            bidId: string | null;
            reference: string;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            bankAccountId: string | null;
            holdingId: string | null;
            processedAt: Date | null;
            corporateBondAllocationId: string | null;
            repoAgreementId: string | null;
        })[];
        generatedAt: Date;
        fileName: string;
    }>;
    private calculatePerformanceData;
    private createMaturityLadder;
    private performRiskAnalysis;
    private calculateAverageYield;
    private calculatePortfolioDuration;
    checkUpcomingMaturities(): Promise<{
        count: number;
        maturities: ({
            user: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
            };
            security: {
                name: string;
                type: import(".prisma/client").$Enums.SecurityType;
                code: string;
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
    }>;
}
