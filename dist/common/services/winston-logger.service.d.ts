import { LoggerService as NestLoggerService } from '@nestjs/common';
export declare class WinstonLoggerService implements NestLoggerService {
    private logger;
    private context?;
    constructor(context?: string);
    private createLogger;
    log(message: string, context?: string): void;
    error(message: string, trace?: string, context?: string): void;
    warn(message: string, context?: string): void;
    debug(message: string, context?: string): void;
    verbose(message: string, context?: string): void;
    logHttp(data: {
        method: string;
        url: string;
        statusCode: number;
        duration: number;
        userId?: string;
        ip?: string;
        userAgent?: string;
        correlationId?: string;
        requestBody?: any;
        responseBody?: any;
        error?: string;
    }): void;
    logAudit(data: {
        action: string;
        userId?: string;
        entityType: string;
        entityId: string;
        oldValue?: any;
        newValue?: any;
        ip?: string;
        userAgent?: string;
        correlationId?: string;
        severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    }): void;
    logSecurity(data: {
        event: string;
        userId?: string;
        ip?: string;
        userAgent?: string;
        severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
        details?: any;
        correlationId?: string;
    }): void;
    logBusiness(data: {
        event: string;
        category: 'AUCTION' | 'BID' | 'TRADE' | 'PAYMENT' | 'SETTLEMENT' | 'KYC' | 'OTHER';
        userId?: string;
        entityId?: string;
        amount?: number;
        metadata?: any;
        correlationId?: string;
    }): void;
}
