declare class BidSubmissionItem {
    bidId: string;
    investorId: string;
    bidType: string;
    amount: number;
    yield?: number;
    csdAccountNumber: string;
}
export declare class CreatePdSubmissionDto {
    auctionId: string;
    pdCode: string;
    omnibusReference: string;
    submissionType: string;
    bids: BidSubmissionItem[];
    signedBy?: string;
}
export {};
