import { PrismaService } from '../prisma/prisma.service';
export declare class PositionService {
    private prisma;
    constructor(prisma: PrismaService);
    getPosition(userId: string, securityId: string): Promise<({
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
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        type: import(".prisma/client").$Enums.PositionType;
        updatedAt: Date;
        csdAccountNumber: string | null;
        securityId: string;
        currentPrice: number | null;
        marketValue: number | null;
        unrealizedPnL: number | null;
        quantity: number;
        averageCost: number;
        realizedPnL: number;
        totalCost: number;
        availableQuantity: number;
        lockedQuantity: number;
        lastUpdated: Date;
    }) | null>;
    getAllPositions(userId: string): Promise<({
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
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        type: import(".prisma/client").$Enums.PositionType;
        updatedAt: Date;
        csdAccountNumber: string | null;
        securityId: string;
        currentPrice: number | null;
        marketValue: number | null;
        unrealizedPnL: number | null;
        quantity: number;
        averageCost: number;
        realizedPnL: number;
        totalCost: number;
        availableQuantity: number;
        lockedQuantity: number;
        lastUpdated: Date;
    })[]>;
    lockPosition(userId: string, securityId: string, quantity: number): Promise<void>;
    unlockPosition(userId: string, securityId: string, quantity: number): Promise<void>;
    calculateUnrealizedPnL(position: any): Promise<number>;
    getPortfolioValue(userId: string): Promise<number>;
    checkPositionLimits(userId: string, securityId: string, quantity: number): Promise<boolean>;
    private updatePositionMarketValue;
    getPositionSummary(userId: string): Promise<{
        positions: ({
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
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            type: import(".prisma/client").$Enums.PositionType;
            updatedAt: Date;
            csdAccountNumber: string | null;
            securityId: string;
            currentPrice: number | null;
            marketValue: number | null;
            unrealizedPnL: number | null;
            quantity: number;
            averageCost: number;
            realizedPnL: number;
            totalCost: number;
            availableQuantity: number;
            lockedQuantity: number;
            lastUpdated: Date;
        })[];
        summary: {
            totalCost: number;
            totalMarketValue: number;
            totalUnrealizedPnL: number;
            totalRealizedPnL: number;
            totalPnL: number;
            returnPercent: number;
        };
    }>;
}
