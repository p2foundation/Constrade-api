export declare class CreateOrderDto {
    securityId: string;
    type: string;
    amount: number;
    priceType: string;
    limitPrice?: number;
    validity?: string;
    notes?: string;
}
export declare class SecurityMarketDataDto {
    id: string;
    name: string;
    code: string;
    type: string;
    currentPrice: number;
    bidPrice: number;
    askPrice: number;
    dayChange: number;
    dayChangePercent: number;
    volume: number;
    yield: number;
    lastTradeTime: Date;
    marketStatus: string;
}
export declare class OrderDto {
    id: string;
    userId: string;
    security: {
        id: string;
        name: string;
        code: string;
        type: string;
    };
    type: string;
    amount: number;
    priceType: string;
    limitPrice?: number;
    status: string;
    filledAmount: number;
    remainingAmount: number;
    averageFillPrice: number;
    validity: string;
    createdAt: Date;
    executedAt?: Date;
    cancelledAt?: Date;
    reference: string;
}
export declare class TradeDto {
    id: string;
    orderId: string;
    security: {
        id: string;
        name: string;
        code: string;
        type: string;
    };
    type: string;
    amount: number;
    price: number;
    value: number;
    commission: number;
    netValue: number;
    counterparty: string;
    executedAt: Date;
    reference: string;
    settlementDate: Date;
}
export declare class CreateOrderResponseDto {
    message: string;
    order: OrderDto;
    reference: string;
    estimatedExecutionTime?: Date;
}
export declare class OrderListResponseDto {
    orders: OrderDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class TradeListResponseDto {
    trades: TradeDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class MarketDataResponseDto {
    securities: SecurityMarketDataDto[];
    marketStatus: string;
    session: string;
    marketOpen: Date;
    marketClose: Date;
    lastUpdate: Date;
}
export declare class GetOrdersQueryDto {
    securityId?: string;
    type?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
}
export declare class GetTradesQueryDto {
    securityId?: string;
    type?: string;
    startDate?: Date;
    endDate?: Date;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
}
export declare class CancelOrderDto {
    reason: string;
}
