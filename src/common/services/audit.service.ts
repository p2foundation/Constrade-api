import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export enum AuditAction {
  // Bid Operations
  BID_CREATE = 'BID_CREATE',
  BID_UPDATE = 'BID_UPDATE',
  BID_CANCEL = 'BID_CANCEL',
  BID_ALLOCATE = 'BID_ALLOCATE',
  BID_REJECT = 'BID_REJECT',

  // Auction Operations
  AUCTION_CREATE = 'AUCTION_CREATE',
  AUCTION_UPDATE = 'AUCTION_UPDATE',
  AUCTION_OPEN = 'AUCTION_OPEN',
  AUCTION_CLOSE = 'AUCTION_CLOSE',
  AUCTION_RESULTS_PROCESS = 'AUCTION_RESULTS_PROCESS',

  // Allocation Operations
  ALLOCATION_CREATE = 'ALLOCATION_CREATE',
  ALLOCATION_UPDATE = 'ALLOCATION_UPDATE',
  ALLOCATION_CONFIRM = 'ALLOCATION_CONFIRM',

  // Settlement Operations
  SETTLEMENT_CREATE = 'SETTLEMENT_CREATE',
  SETTLEMENT_BATCH_CREATE = 'SETTLEMENT_BATCH_CREATE',
  SETTLEMENT_CSD_GENERATE = 'SETTLEMENT_CSD_GENERATE',
  SETTLEMENT_CSD_UPLOAD = 'SETTLEMENT_CSD_UPLOAD',
  SETTLEMENT_CONFIRM = 'SETTLEMENT_CONFIRM',
  SETTLEMENT_HOLDING_CREATE = 'SETTLEMENT_HOLDING_CREATE',

  // Payment Operations
  PAYMENT_INITIATE = 'PAYMENT_INITIATE',
  PAYMENT_VERIFY = 'PAYMENT_VERIFY',
  PAYMENT_CONFIRM = 'PAYMENT_CONFIRM',
  PAYMENT_REJECT = 'PAYMENT_REJECT',
  PAYMENT_EVIDENCE_UPLOAD = 'PAYMENT_EVIDENCE_UPLOAD',

  // PD Submission Operations
  PD_SUBMISSION_CREATE = 'PD_SUBMISSION_CREATE',
  PD_SUBMISSION_SUBMIT = 'PD_SUBMISSION_SUBMIT',
  PD_SUBMISSION_CONFIRM = 'PD_SUBMISSION_CONFIRM',

  // User Operations
  USER_CREATE = 'USER_CREATE',
  USER_UPDATE = 'USER_UPDATE',
  USER_ROLE_UPDATE = 'USER_ROLE_UPDATE',
  USER_SUSPEND = 'USER_SUSPEND',
  USER_ACTIVATE = 'USER_ACTIVATE',
  USER_DEACTIVATE = 'USER_DEACTIVATE',
  USER_DELETE = 'USER_DELETE',

  // KYC Operations
  KYC_SUBMIT = 'KYC_SUBMIT',
  KYC_APPROVE = 'KYC_APPROVE',
  KYC_REJECT = 'KYC_REJECT',
  KYC_REQUEST_INFO = 'KYC_REQUEST_INFO',
  KYC_DOCUMENT_UPLOAD = 'KYC_DOCUMENT_UPLOAD',
  KYC_DOCUMENT_REUPLOAD = 'KYC_DOCUMENT_REUPLOAD',
  KYC_DOCUMENT_DELETE = 'KYC_DOCUMENT_DELETE',

  // Security Events
  SECURITY_LOGIN = 'SECURITY_LOGIN',
  SECURITY_LOGOUT = 'SECURITY_LOGOUT',
  SECURITY_LOGIN_FAILED = 'SECURITY_LOGIN_FAILED',
  SECURITY_ACCESS_DENIED = 'SECURITY_ACCESS_DENIED',
  SECURITY_RATE_LIMIT_EXCEEDED = 'SECURITY_RATE_LIMIT_EXCEEDED',
  SECURITY_SUSPICIOUS_ACTIVITY = 'SECURITY_SUSPICIOUS_ACTIVITY',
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

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create an audit log entry
   */
  async log(data: AuditLogData): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: data.userId,
          action: data.action,
          entityType: data.entityType,
          entityId: data.entityId,
          oldValue: data.oldValue ? JSON.stringify(data.oldValue) : undefined,
          newValue: data.newValue ? JSON.stringify(data.newValue) : undefined,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
        },
      });

      // Log critical operations to console as well
      if (data.severity === 'CRITICAL' || data.severity === 'HIGH') {
        this.logger.warn(
          `🔴 CRITICAL AUDIT: ${data.action} by ${data.userId} on ${data.entityType}:${data.entityId}`,
          data.metadata,
        );
      }
    } catch (error) {
      // Don't throw - audit logging should never break the main flow
      this.logger.error(`Failed to create audit log: ${error.message}`, error.stack);
    }
  }

  /**
   * Log bid operations
   */
  async logBidOperation(
    userId: string,
    action: AuditAction,
    bidId: string,
    data: {
      auctionId?: string;
      amount?: number;
      type?: string;
      status?: string;
      ipAddress?: string;
      userAgent?: string;
      metadata?: Record<string, any>;
    },
  ): Promise<void> {
    await this.log({
      userId,
      action,
      entityType: 'Bid',
      entityId: bidId,
      newValue: {
        auctionId: data.auctionId,
        amount: data.amount,
        type: data.type,
        status: data.status,
      },
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      metadata: data.metadata,
      severity: 'HIGH',
    });
  }

  /**
   * Log allocation operations
   */
  async logAllocationOperation(
    userId: string,
    action: AuditAction,
    allotmentId: string,
    data: {
      bidId?: string;
      auctionId?: string;
      allocatedAmount?: number;
      clearingYield?: number;
      ipAddress?: string;
      userAgent?: string;
      metadata?: Record<string, any>;
    },
  ): Promise<void> {
    await this.log({
      userId,
      action,
      entityType: 'Allotment',
      entityId: allotmentId,
      newValue: {
        bidId: data.bidId,
        auctionId: data.auctionId,
        allocatedAmount: data.allocatedAmount,
        clearingYield: data.clearingYield,
      },
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      metadata: data.metadata,
      severity: 'CRITICAL',
    });
  }

  /**
   * Log settlement operations
   */
  async logSettlementOperation(
    userId: string,
    action: AuditAction,
    settlementId: string,
    data: {
      batchId?: string;
      amount?: number;
      status?: string;
      ipAddress?: string;
      userAgent?: string;
      metadata?: Record<string, any>;
    },
  ): Promise<void> {
    await this.log({
      userId,
      action,
      entityType: 'Settlement',
      entityId: settlementId,
      newValue: {
        batchId: data.batchId,
        amount: data.amount,
        status: data.status,
      },
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      metadata: data.metadata,
      severity: 'CRITICAL',
    });
  }

  /**
   * Log payment operations
   */
  async logPaymentOperation(
    userId: string,
    action: AuditAction,
    transactionId: string,
    data: {
      amount?: number;
      type?: string;
      status?: string;
      reference?: string;
      ipAddress?: string;
      userAgent?: string;
      metadata?: Record<string, any>;
    },
  ): Promise<void> {
    await this.log({
      userId,
      action,
      entityType: 'Transaction',
      entityId: transactionId,
      newValue: {
        amount: data.amount,
        type: data.type,
        status: data.status,
        reference: data.reference,
      },
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      metadata: data.metadata,
      severity: 'CRITICAL',
    });
  }

  /**
   * Log security events
   */
  async logSecurityEvent(
    userId: string | null,
    action: AuditAction,
    data: {
      ipAddress?: string;
      userAgent?: string;
      description?: string;
      severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      metadata?: Record<string, any>;
    },
  ): Promise<void> {
    await this.log({
      userId: userId || 'SYSTEM',
      action,
      entityType: 'Security',
      entityId: 'N/A',
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      metadata: {
        description: data.description,
        ...data.metadata,
      },
      severity: data.severity || 'HIGH',
    });
  }
}

