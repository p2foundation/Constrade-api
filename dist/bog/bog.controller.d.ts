import { BogService } from './bog.service';
export declare class BogController {
    private readonly bogService;
    constructor(bogService: BogService);
    submitAuctionSchedule(auctionData: any): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    submitBids(auctionId: string): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    getAuctionResults(auctionId: string): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    submitSettlementInstructions(settlementData: any): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    getMarketData(): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    submitWeeklyPositionStatement(weekData: any): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    submitMonthlyComplianceReport(monthData: any): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    syncCsdRegistry(): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    validateInvestor(investorData: any): Promise<{
        status: string;
        message: string;
        results: any;
        cutoffYield: number;
        weightedAvgYield: number;
        timestamp: string;
        requestId: string;
        registrations?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        registrations: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        data?: undefined;
    } | {
        status: string;
        message: string;
        data: any;
        timestamp: string;
        requestId: string;
        results?: undefined;
        cutoffYield?: undefined;
        weightedAvgYield?: undefined;
        registrations?: undefined;
    }>;
    getBogStatus(): Promise<{
        apiStatus: string;
        lastSync: Date;
        primaryDealerCode: string | undefined;
        services: {
            auctionSubmission: string;
            settlementProcessing: string;
            reporting: string;
            marketData: string;
            csdSync: string;
        };
    }>;
    testConnection(): Promise<{
        status: string;
        response: {
            status: string;
            message: string;
            results: any;
            cutoffYield: number;
            weightedAvgYield: number;
            timestamp: string;
            requestId: string;
            registrations?: undefined;
            data?: undefined;
        } | {
            status: string;
            message: string;
            registrations: any;
            timestamp: string;
            requestId: string;
            results?: undefined;
            cutoffYield?: undefined;
            weightedAvgYield?: undefined;
            data?: undefined;
        } | {
            status: string;
            message: string;
            data: any;
            timestamp: string;
            requestId: string;
            results?: undefined;
            cutoffYield?: undefined;
            weightedAvgYield?: undefined;
            registrations?: undefined;
        };
        timestamp: Date;
        error?: undefined;
    } | {
        status: string;
        error: any;
        timestamp: Date;
        response?: undefined;
    }>;
}
