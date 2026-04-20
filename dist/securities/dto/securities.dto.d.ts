export declare class SecurityDto {
    id: string;
    name: string;
    code: string;
    type: string;
    issueDate: Date;
    maturityDate: Date;
    couponRate?: number;
    faceValue: number;
    minDenomination: number;
    sector?: string;
    prospectusUrl?: string;
    isActive: boolean;
    isTradable: boolean;
    currentPrice: number;
    currentYield: number;
    dayChange: number;
    dayChangePercent: number;
    volume: number;
    lastTradeTime: Date;
    createdAt: Date;
}
export declare class SecurityListResponseDto {
    securities: SecurityDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class MarketSummaryDto {
    marketStatus: string;
    session: string;
    marketOpen: Date;
    marketClose: Date;
    totalVolume: number;
    activeSecurities: number;
    averageYield: number;
    topPerformers: Array<{
        id: string;
        name: string;
        changePercent: number;
    }>;
    lastUpdate: Date;
}
export declare class GetSecuritiesQueryDto {
    type?: string;
    isActive?: boolean;
    isTradable?: boolean;
    minMaturityDays?: number;
    maxMaturityDays?: number;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
}
