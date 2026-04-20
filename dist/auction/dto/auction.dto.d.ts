export declare class CreateBidDto {
    auctionId: string;
    type: string;
    amount: number;
    yield?: number;
}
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
    prospectusUrl?: string;
    isActive: boolean;
}
export declare class AuctionDto {
    id: string;
    auctionCode?: string;
    security: SecurityDto;
    auctionDate: Date;
    announcementDate?: Date;
    biddingOpenDate?: Date;
    biddingCloseDate?: Date;
    settlementDate: Date;
    status: string;
    totalBids: number;
    totalAmount: number;
    targetAmount?: number;
    minBidAmount: number;
    maxBidAmount?: number;
    cutoffYield?: number;
}
export declare class BidDto {
    id: string;
    userId: string;
    auctionId: string;
    type: string;
    amount: number;
    yield?: number;
    status: string;
    allocatedAmount?: number;
    allocatedYield?: number;
    isWinning: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class AuctionListResponseDto {
    auctions: AuctionDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class BidListResponseDto {
    bids: BidDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class CreateBidResponseDto {
    message: string;
    bid: BidDto;
    reference: string;
}
export declare class GetAuctionsQueryDto {
    securityType?: string;
    status?: string;
    page?: number;
    limit?: number;
}
export declare class GetBidsQueryDto {
    auctionId?: string;
    status?: string;
    type?: string;
    page?: number;
    limit?: number;
}
