import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { UserActivityService } from './user-activity.service';
export declare class ActivityTrackingMiddleware implements NestMiddleware {
    private readonly activityService;
    private readonly logger;
    private readonly excludedPaths;
    constructor(activityService: UserActivityService);
    use(req: Request, res: Response, next: NextFunction): Promise<void>;
    private shouldSkipPath;
    private getClientIp;
    private trackRequest;
    private trackResponse;
    private detectSuspiciousRequest;
    private trackApiUsage;
    private trackErrorResponse;
}
