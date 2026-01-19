import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';
export declare class AuditInterceptor implements NestInterceptor {
    private prisma;
    private readonly logger;
    private readonly winstonLogger;
    constructor(prisma: PrismaService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private isSensitiveOperation;
    private getSeverity;
    private extractEntityType;
    private extractEntityId;
    private logToDatabase;
    private getClientIp;
}
