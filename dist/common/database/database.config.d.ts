export interface DatabaseConfig {
    provider: 'local' | 'supabase';
    url: string;
    poolingUrl?: string;
    serviceRoleKey?: string;
    projectId?: string;
}
export declare class DatabaseManager {
    private static instance;
    private config;
    private constructor();
    static getInstance(): DatabaseManager;
    private loadConfig;
    getConfig(): DatabaseConfig;
    getDatabaseUrl(): string;
    getDirectDatabaseUrl(): string;
    isSupabase(): boolean;
    isLocal(): boolean;
    getSupabaseClient(): any;
    testConnection(): Promise<{
        success: boolean;
        message: string;
    }>;
    runHealthCheck(): Promise<{
        database: {
            success: boolean;
            message: string;
        };
        extensions: {
            success: boolean;
            missing: string[];
        };
        tables: {
            success: boolean;
            count: number;
        };
    }>;
}
export declare const databaseManager: DatabaseManager;
export declare const config: {
    development: {
        provider: string;
        logQueries: boolean;
        errorFormat: "pretty";
    };
    production: {
        provider: string;
        logQueries: boolean;
        errorFormat: "minimal";
    };
    test: {
        provider: string;
        logQueries: boolean;
        errorFormat: "minimal";
    };
};
