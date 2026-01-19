import { PrismaService } from '../../prisma/prisma.service';
export declare enum AuditAction {
    BID_CREATE = "BID_CREATE",
    BID_UPDATE = "BID_UPDATE",
    BID_CANCEL = "BID_CANCEL",
    BID_ALLOCATE = "BID_ALLOCATE",
    BID_REJECT = "BID_REJECT",
    AUCTION_CREATE = "AUCTION_CREATE",
    AUCTION_UPDATE = "AUCTION_UPDATE",
    AUCTION_OPEN = "AUCTION_OPEN",
    AUCTION_CLOSE = "AUCTION_CLOSE",
    AUCTION_RESULTS_PROCESS = "AUCTION_RESULTS_PROCESS",
    ALLOCATION_CREATE = "ALLOCATION_CREATE",
    ALLOCATION_UPDATE = "ALLOCATION_UPDATE",
    ALLOCATION_CONFIRM = "ALLOCATION_CONFIRM",
    SETTLEMENT_CREATE = "SETTLEMENT_CREATE",
    SETTLEMENT_BATCH_CREATE = "SETTLEMENT_BATCH_CREATE",
    SETTLEMENT_CSD_GENERATE = "SETTLEMENT_CSD_GENERATE",
    SETTLEMENT_CSD_UPLOAD = "SETTLEMENT_CSD_UPLOAD",
    SETTLEMENT_CONFIRM = "SETTLEMENT_CONFIRM",
    SETTLEMENT_HOLDING_CREATE = "SETTLEMENT_HOLDING_CREATE",
    PAYMENT_INITIATE = "PAYMENT_INITIATE",
    PAYMENT_VERIFY = "PAYMENT_VERIFY",
    PAYMENT_CONFIRM = "PAYMENT_CONFIRM",
    PAYMENT_REJECT = "PAYMENT_REJECT",
    PAYMENT_EVIDENCE_UPLOAD = "PAYMENT_EVIDENCE_UPLOAD",
    PD_SUBMISSION_CREATE = "PD_SUBMISSION_CREATE",
    PD_SUBMISSION_SUBMIT = "PD_SUBMISSION_SUBMIT",
    PD_SUBMISSION_CONFIRM = "PD_SUBMISSION_CONFIRM",
    USER_CREATE = "USER_CREATE",
    USER_UPDATE = "USER_UPDATE",
    USER_ROLE_UPDATE = "USER_ROLE_UPDATE",
    USER_SUSPEND = "USER_SUSPEND",
    USER_ACTIVATE = "USER_ACTIVATE",
    USER_DEACTIVATE = "USER_DEACTIVATE",
    USER_DELETE = "USER_DELETE",
    KYC_SUBMIT = "KYC_SUBMIT",
    KYC_APPROVE = "KYC_APPROVE",
    KYC_REJECT = "KYC_REJECT",
    KYC_REQUEST_INFO = "KYC_REQUEST_INFO",
    KYC_DOCUMENT_UPLOAD = "KYC_DOCUMENT_UPLOAD",
    KYC_DOCUMENT_REUPLOAD = "KYC_DOCUMENT_REUPLOAD",
    KYC_DOCUMENT_DELETE = "KYC_DOCUMENT_DELETE",
    SECURITY_LOGIN = "SECURITY_LOGIN",
    SECURITY_LOGOUT = "SECURITY_LOGOUT",
    SECURITY_LOGIN_FAILED = "SECURITY_LOGIN_FAILED",
    SECURITY_ACCESS_DENIED = "SECURITY_ACCESS_DENIED",
    SECURITY_RATE_LIMIT_EXCEEDED = "SECURITY_RATE_LIMIT_EXCEEDED",
    SECURITY_SUSPICIOUS_ACTIVITY = "SECURITY_SUSPICIOUS_ACTIVITY"
}
export interface AuditLogData {
    userId: string;
    action: AuditAction | string;
    entityType: string;
    entityId: string;
    oldValue?: any;
    newValue?: any;
    ipAddress?: string;
    userAgent?: string;
    metadata?: Record<string, any>;
    severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}
export declare class AuditService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    log(data: AuditLogData): Promise<void>;
    logBidOperation(userId: string, action: AuditAction, bidId: string, data: {
        auctionId?: string;
        amount?: number;
        type?: string;
        status?: string;
        ipAddress?: string;
        userAgent?: string;
        metadata?: Record<string, any>;
    }): Promise<void>;
    logAllocationOperation(userId: string, action: AuditAction, allotmentId: string, data: {
        bidId?: string;
        auctionId?: string;
        allocatedAmount?: number;
        clearingYield?: number;
        ipAddress?: string;
        userAgent?: string;
        metadata?: Record<string, any>;
    }): Promise<void>;
    logSettlementOperation(userId: string, action: AuditAction, settlementId: string, data: {
        batchId?: string;
        amount?: number;
        status?: string;
        ipAddress?: string;
        userAgent?: string;
        metadata?: Record<string, any>;
    }): Promise<void>;
    logPaymentOperation(userId: string, action: AuditAction, transactionId: string, data: {
        amount?: number;
        type?: string;
        status?: string;
        reference?: string;
        ipAddress?: string;
        userAgent?: string;
        metadata?: Record<string, any>;
    }): Promise<void>;
    logSecurityEvent(userId: string | null, action: AuditAction, data: {
        ipAddress?: string;
        userAgent?: string;
        description?: string;
        severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
        metadata?: Record<string, any>;
    }): Promise<void>;
}
