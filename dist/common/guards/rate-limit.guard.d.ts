import { ExecutionContext, CanActivate } from '@nestjs/common';
export declare class RateLimitGuard implements CanActivate {
    private readonly logger;
    private readonly rateLimitStore;
    private readonly defaultLimit;
    private readonly defaultWindow;
    canActivate(context: ExecutionContext): Promise<boolean>;
    private getIdentifier;
    private getClientIp;
    private getLimitForPath;
    private cleanupExpiredEntries;
}
