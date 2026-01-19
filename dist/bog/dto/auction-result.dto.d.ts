declare class PdAllocationItem {
    pdCode: string;
    omnibusReference: string;
    allocatedAmount: number;
    clearingYield: number;
    allocationDetails?: string;
}
declare class BidResultItem {
    investorId: string;
    bidId: string;
    requestedAmount: number;
    allocatedAmount: number;
    allocatedYield: number;
    status: string;
}
export declare class AuctionResultDto {
    auctionId: string;
    resultTime: Date;
    totalOffered: number;
    totalAllocated: number;
    cutoffYield: number;
    weightedAvgYield: number;
    pdAllocations: PdAllocationItem[];
    bidResults?: BidResultItem[];
    bogRequestId: string;
}
export {};
