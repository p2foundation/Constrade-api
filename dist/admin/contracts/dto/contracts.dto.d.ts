export declare enum ContractType {
    BID_CONFIRMATION = "BID_CONFIRMATION",
    TRADE_CONFIRMATION = "TRADE_CONFIRMATION",
    ALLOCATION_NOTICE = "ALLOCATION_NOTICE",
    SETTLEMENT_AGREEMENT = "SETTLEMENT_AGREEMENT",
    ACCOUNT_STATEMENT = "ACCOUNT_STATEMENT"
}
export declare enum ReportType {
    TRANSACTION_HISTORY = "TRANSACTION_HISTORY",
    COMPLIANCE_REPORT = "COMPLIANCE_REPORT",
    USER_ACTIVITY = "USER_ACTIVITY",
    AUCTION_SUMMARY = "AUCTION_SUMMARY",
    FINANCIAL_STATEMENT = "FINANCIAL_STATEMENT"
}
export declare class GenerateContractDto {
    transactionId: string;
    contractType: ContractType;
    templateId?: string;
    customFields?: Record<string, any>;
}
export declare class TransactionReportDto {
    startDate: string;
    endDate: string;
    userIds?: string[];
    transactionTypes?: string[];
    reportType?: ReportType;
    format?: 'PDF' | 'EXCEL' | 'CSV';
}
export declare class ComplianceReportDto {
    startDate?: string;
    endDate?: string;
    userId?: string;
    riskLevels?: string[];
    complianceFlags?: string[];
}
export declare class BatchContractDto {
    transactionIds: string[];
    contractType: ContractType;
    templateId?: string;
}
