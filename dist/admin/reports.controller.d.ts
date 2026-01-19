import type { Response } from 'express';
import { ReportsService } from './reports.service';
export declare class AdminReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getReport(type: string, query: any, res: Response): Promise<void>;
}
