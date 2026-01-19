import { PrismaService } from '../prisma/prisma.service';
export interface ReportFilters {
    startDate?: string;
    endDate?: string;
    status?: string;
    role?: string;
    auctionType?: string;
    securityType?: string;
    userId?: string;
    auctionId?: string;
}
export declare class ReportsService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    generateUserReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer>;
    generateAuctionReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer>;
    generateTransactionReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer>;
    generateBidReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer>;
    generateKycReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer>;
    private generateCSV;
    private generatePDF;
}
