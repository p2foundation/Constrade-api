import { ConfigService } from '@nestjs/config';
export declare class HealthController {
    private configService;
    private readonly databaseManager;
    constructor(configService: ConfigService);
    getHealth(): Promise<{
        status: string;
        timestamp: string;
        service: string;
        version: string;
    }>;
    getDatabaseInfo(): Promise<{
        timestamp: string;
        database: {
            provider: string;
            type: string;
            isSupabase: boolean;
            connection: string;
            status: string;
        };
        environment: {
            nodeEnv: string | undefined;
            port: string | undefined;
        };
    }>;
    getSupabaseHealth(): Promise<{
        status: string;
        timestamp: string;
        database: {
            provider: "supabase" | "local";
            connection: boolean;
            message: string;
            responseTime: string;
            extensions: {
                success: boolean;
                missing: string[];
            };
            tables: {
                success: boolean;
                count: number;
            };
        };
        bogCompliance: {
            operational: boolean;
            tables: {};
            totalTables: number;
            existingTables: number;
            error?: undefined;
        } | {
            operational: boolean;
            error: any;
            tables?: undefined;
            totalTables?: undefined;
            existingTables?: undefined;
        };
        cutoffMonitoring: {
            operational: any;
            functionExists: any;
            recentChecksIn24h: any;
            cutoffTime: string;
            status: string;
            error?: undefined;
        } | {
            operational: boolean;
            error: any;
            functionExists?: undefined;
            recentChecksIn24h?: undefined;
            cutoffTime?: undefined;
            status?: undefined;
        };
        overall: {
            ready: any;
            checks: {
                database: boolean;
                extensions: boolean;
                tables: boolean;
                bogCompliance: boolean;
                cutoffMonitoring: any;
            };
            error?: undefined;
        };
    } | {
        status: string;
        timestamp: string;
        database: {
            provider: "supabase" | "local";
            connection: boolean;
            message: any;
            responseTime: string;
            extensions?: undefined;
            tables?: undefined;
        };
        overall: {
            ready: boolean;
            error: any;
            checks?: undefined;
        };
        bogCompliance?: undefined;
        cutoffMonitoring?: undefined;
    }>;
    getBogComplianceStatus(): Promise<{
        status: string;
        timestamp: string;
        auditLogs: {
            recent: any;
            summary: any;
        };
        cutoffMonitoring: {
            recentChecks: any;
            operational: boolean;
        };
        compliance: {
            auditLoggingEnabled: boolean;
            cutoffMonitoringEnabled: boolean;
            networkFailureLoggingEnabled: boolean;
            regulatoryReportingEnabled: boolean;
        };
        error?: undefined;
    } | {
        status: string;
        timestamp: string;
        error: any;
        auditLogs?: undefined;
        cutoffMonitoring?: undefined;
        compliance?: undefined;
    }>;
    getDemoReadyStatus(): Promise<{
        overall: any;
        checks: {
            database: boolean;
            extensions: boolean;
            tables: boolean;
            bogCompliance: boolean;
            demoData: {
                users: boolean;
                securities: boolean;
                auctions: boolean;
                admins: boolean;
            };
        };
        data: {
            userCount: any;
            securityCount: any;
            auctionCount: any;
            adminCount: any;
        };
        timestamp: string;
        recommendations: string[];
    } | {
        overall: boolean;
        status: string;
        error: any;
        timestamp: string;
    }>;
    private checkBogComplianceTables;
    private checkCutoffMonitoring;
    private generateRecommendations;
}
