import { PrismaService } from '../prisma/prisma.service';
export interface CsdFileRecord {
    SETTLEMENT_DATE: string;
    TRANSACTION_TYPE: string;
    SECURITY_CODE: string;
    CSD_ACCOUNT_NUMBER: string;
    QUANTITY: string;
    CASH_AMOUNT: string;
    REFERENCE_NUMBER: string;
    PD_CODE: string;
    SETTLEMENT_BANK: string;
    BANK_ACCOUNT: string;
}
export declare class CsdFileService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    generateCsdFile(csdBatchId: string): Promise<Buffer>;
    private createCsvBuffer;
    private calculateQuantity;
    private formatDate;
    private updateBatchStatus;
    getCsdFileUrl(csdBatchId: string): Promise<string>;
    validateCsdFile(fileBuffer: Buffer): Promise<{
        valid: boolean;
        errors: string[];
        recordCount: number;
    }>;
}
