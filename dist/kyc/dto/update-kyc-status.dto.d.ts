export declare enum KycStatus {
    PENDING = "PENDING",
    VERIFIED = "VERIFIED",
    REJECTED = "REJECTED",
    UNDER_REVIEW = "UNDER_REVIEW"
}
export declare class UpdateKycStatusDto {
    status: KycStatus;
    rejectionReason?: string;
}
