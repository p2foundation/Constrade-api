import { ConfigService } from '@nestjs/config';
export interface BogAuctionCalendar {
    auctionId: string;
    securityType: string;
    auctionDate: string;
    settlementDate: string;
    targetAmount: number;
    minBidAmount: number;
    maxBidAmount?: number;
}
export interface BogSubmissionRequest {
    auctionId: string;
    pdCode: string;
    omnibusReference: string;
    submissionType: 'COMPETITIVE' | 'NON_COMPETITIVE' | 'MIXED';
    totalAmount: number;
    bidCount: number;
    bids: Array<{
        amount: number;
        yield?: number;
        type: 'COMPETITIVE' | 'NON_COMPETITIVE';
    }>;
    signature: string;
}
export interface BogSubmissionResponse {
    submissionId: string;
    status: 'RECEIVED' | 'ACCEPTED' | 'REJECTED';
    timestamp: string;
    message?: string;
}
export interface BogAuctionResult {
    auctionId: string;
    status: 'COMPLETED';
    cutoffYield: number;
    weightedAvgYield: number;
    totalAccepted: number;
    totalRejected: number;
    allocations: Array<{
        omnibusReference: string;
        allocatedAmount: number;
        clearingYield: number;
    }>;
}
export declare class BogApiService {
    private readonly configService;
    private readonly logger;
    private readonly apiClient;
    private readonly isConfigured;
    constructor(configService: ConfigService);
    private createHttpsAgent;
    isAvailable(): boolean;
    getAuctionCalendar(params?: {
        from?: string;
        to?: string;
        securityType?: string;
    }): Promise<BogAuctionCalendar[]>;
    submitPdOrder(request: BogSubmissionRequest): Promise<BogSubmissionResponse>;
    getAuctionResults(auctionId: string): Promise<BogAuctionResult>;
    getSubmissionStatus(submissionId: string): Promise<BogSubmissionResponse>;
    healthCheck(): Promise<{
        status: 'UP' | 'DOWN';
        message: string;
    }>;
}
