import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
export declare class LoggingInterceptor implements NestInterceptor {
    private readonly logger;
    private readonly winstonLogger;
    constructor();
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private isImportantEndpoint;
}
