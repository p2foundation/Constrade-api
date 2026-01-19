export interface ConnectionOptions {
    maxRetries?: number;
    retryDelay?: number;
    timeout?: number;
    usePooling?: boolean;
}
export declare class DatabaseConnectionManager {
    private static instance;
    private prisma;
    private isConnected;
    private connectionAttempts;
    private constructor();
    static getInstance(): DatabaseConnectionManager;
    getConnection(options?: ConnectionOptions): Promise<any>;
    disconnect(): Promise<void>;
    healthCheck(): Promise<{
        connected: boolean;
        latency?: number;
        error?: string;
    }>;
    executeWithRetry<T>(operation: (prisma: any) => Promise<T>, options?: ConnectionOptions): Promise<T>;
    executeBogOperation<T>(operation: (prisma: any) => Promise<T>, timeoutMs?: number): Promise<T>;
}
export declare const connectionManager: DatabaseConnectionManager;
