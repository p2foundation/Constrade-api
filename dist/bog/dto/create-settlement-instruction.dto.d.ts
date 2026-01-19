declare class SettlementInstructionItem {
    allotmentId: string;
    investorId: string;
    csdAccountNumber: string;
    securityCode: string;
    amount: number;
    cashAmount: number;
    settlementBankAccount: string;
    reference: string;
}
export declare class CreateSettlementInstructionDto {
    settlementDate: Date;
    csdBatchId: string;
    instructions: SettlementInstructionItem[];
    pdCode: string;
}
export {};
