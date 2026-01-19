export declare class HoldingDto {
    id: string;
    userId: string;
    security: {
        id: string;
        name: string;
        code: string;
        type: string;
        faceValue: number;
    };
    amount: number;
    purchaseDate: Date;
    maturityDate: Date;
    couponRate?: number;
    nextCouponDate?: Date;
    isMatured: boolean;
    isRedeemed: boolean;
    marketValue: number;
    unrealizedPnL: number;
    yieldToMaturity: number;
    daysToMaturity: number;
    createdAt: Date;
}
export declare class TransactionDto {
    id: string;
    type: string;
    amount: number;
    reference: string;
    status: string;
    description?: string;
    security?: {
        id: string;
        name: string;
        code: string;
        type: string;
    };
    processedAt?: Date;
    createdAt: Date;
}
export declare class PortfolioSummaryDto {
    totalValue: number;
    totalInvested: number;
    totalPnL: number;
    returnPercentage: number;
    holdingsCount: number;
    transactionsCount: number;
    averageYield: number;
    duration: number;
    allocationByType: Record<string, number>;
    maturityBreakdown: Record<string, number>;
}
export declare class PerformanceDto {
    period: string;
    startValue: number;
    endValue: number;
    return: number;
    returnPercentage: number;
    annualizedReturn: number;
    volatility: number;
    sharpeRatio: number;
    maxDrawdown: number;
    dailyData: Array<{
        date: string;
        value: number;
        return: number;
    }>;
}
export declare class PortfolioListResponseDto {
    holdings: HoldingDto[];
    summary: PortfolioSummaryDto;
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class TransactionListResponseDto {
    transactions: TransactionDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class GetHoldingsQueryDto {
    securityType?: string;
    maturityStatus?: string;
    minAmount?: number;
    maxAmount?: number;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
}
export declare class GetTransactionsQueryDto {
    type?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
    minAmount?: number;
    maxAmount?: number;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
}
export declare class GetPerformanceQueryDto {
    period?: string;
    includeDailyData?: boolean;
}
