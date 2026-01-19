export declare enum OrderSide {
    BUY = "BUY",
    SELL = "SELL"
}
export declare enum OrderType {
    MARKET = "MARKET",
    LIMIT = "LIMIT",
    STOP_LOSS = "STOP_LOSS",
    STOP_LIMIT = "STOP_LIMIT"
}
export declare enum TimeInForce {
    GTC = "GTC",
    DAY = "DAY",
    IOC = "IOC",
    FOK = "FOK"
}
export declare class PlaceOrderDto {
    securityId: string;
    side: OrderSide;
    type: OrderType;
    quantity: number;
    price?: number;
    stopPrice?: number;
    timeInForce?: TimeInForce;
    clientReference?: string;
    notes?: string;
}
