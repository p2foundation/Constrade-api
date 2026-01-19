export declare class CreateAuctionDto {
    auctionCode?: string;
    securityId: string;
    announcementDate?: Date;
    biddingOpenDate?: Date;
    biddingCloseDate?: Date;
    targetAmount?: number;
    auctionDate: Date;
    settlementDate: Date;
    minBidAmount: number;
    maxBidAmount?: number;
    notes?: string;
}
