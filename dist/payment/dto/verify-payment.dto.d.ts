export declare enum PaymentVerificationMethod {
    MANUAL = "MANUAL",
    AUTOMATIC = "AUTOMATIC",
    RECONCILIATION = "RECONCILIATION"
}
export declare enum PaymentVerificationStatus {
    PENDING = "PENDING",
    VERIFIED = "VERIFIED",
    REJECTED = "REJECTED",
    DISPUTED = "DISPUTED"
}
export declare class VerifyPaymentDto {
    reference: string;
    method: PaymentVerificationMethod;
    verifiedBy?: string;
    notes?: string;
    verificationData?: {
        bankReference?: string;
        transactionId?: string;
        amount?: number;
        paymentDate?: string;
        [key: string]: any;
    };
    requiresChecker?: boolean;
}
export declare class RejectPaymentDto {
    reference: string;
    reason: string;
    rejectedBy?: string;
}
export declare class UploadPaymentEvidenceDto {
    reference: string;
    evidenceType: 'RECEIPT' | 'SCREENSHOT' | 'BANK_STATEMENT' | 'OTHER';
    description?: string;
    fileUrl?: string;
}
export declare class PaymentVerificationQueryDto {
    status?: PaymentVerificationStatus;
    method?: PaymentVerificationMethod;
    page?: number;
    limit?: number;
}
