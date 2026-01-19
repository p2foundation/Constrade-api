import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';
import {
  VerifyPaymentDto,
  RejectPaymentDto,
  UploadPaymentEvidenceDto,
  PaymentVerificationMethod,
  PaymentVerificationStatus,
  PaymentVerificationQueryDto,
} from './dto/verify-payment.dto';

@Injectable()
export class PaymentVerificationService {
  private readonly logger = new Logger(PaymentVerificationService.name);
  private readonly MAKER_CHECKER_THRESHOLD = 100000; // GHS 100,000 requires checker

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  /**
   * Upload payment evidence (receipt, screenshot, etc.)
   * Users can upload proof of payment while payment is pending
   */
  async uploadPaymentEvidence(
    userId: string,
    dto: UploadPaymentEvidenceDto,
  ) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { reference: dto.reference },
      include: { user: true },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.userId !== userId) {
      throw new ForbiddenException('You can only upload evidence for your own transactions');
    }

    if (transaction.status !== 'PENDING') {
      throw new BadRequestException('Can only upload evidence for pending transactions');
    }

    // Update transaction metadata with evidence
    const updatedTransaction = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        metadata: {
          ...(transaction.metadata && typeof transaction.metadata === 'object'
            ? transaction.metadata
            : {}),
          paymentEvidence: {
            type: dto.evidenceType,
            description: dto.description,
            fileUrl: dto.fileUrl,
            uploadedAt: new Date().toISOString(),
            uploadedBy: userId,
          },
          verificationStatus: PaymentVerificationStatus.PENDING,
        },
      },
    });

    // Notify admins of new evidence
    await this.notifyAdminsOfPaymentEvidence(transaction);

    this.logger.log(
      `Payment evidence uploaded for transaction ${dto.reference} by user ${userId}`,
    );

    return {
      transaction: updatedTransaction,
      message: 'Payment evidence uploaded successfully. Admin will review shortly.',
    };
  }

  /**
   * Manual verification by admin/trader
   * Supports maker-checker for large amounts
   */
  async verifyPaymentManually(
    verifiedBy: string,
    dto: VerifyPaymentDto,
    isChecker: boolean = false,
  ) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { reference: dto.reference },
      include: {
        user: true,
        bid: true,
        auction: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== 'PENDING') {
      throw new BadRequestException(
        `Transaction is already ${transaction.status.toLowerCase()}`,
      );
    }

    // Check if maker-checker is required
    const requiresChecker = dto.requiresChecker ?? transaction.amount >= this.MAKER_CHECKER_THRESHOLD;
    const metadata = transaction.metadata && typeof transaction.metadata === 'object' 
      ? transaction.metadata 
      : {};

    if (requiresChecker && !isChecker) {
      // Maker step: Record initial verification, wait for checker
      const updatedTransaction = await this.prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          metadata: {
            ...metadata,
            verificationStatus: PaymentVerificationStatus.PENDING,
            verificationMethod: PaymentVerificationMethod.MANUAL,
            makerVerification: {
              verifiedBy,
              verifiedAt: new Date().toISOString(),
              notes: dto.notes,
              verificationData: dto.verificationData,
            },
            requiresChecker: true,
          },
        },
      });

      // Notify checkers
      await this.notifyCheckersForApproval(transaction, verifiedBy);

      this.logger.log(
        `Maker verification recorded for ${dto.reference} by ${verifiedBy}. Awaiting checker approval.`,
      );

      return {
        transaction: updatedTransaction,
        message: 'Verification recorded. Awaiting checker approval.',
        requiresChecker: true,
      };
    }

    // Final verification (either no checker required, or checker approving)
    const verificationData = {
      verifiedBy,
      verifiedAt: new Date().toISOString(),
      method: PaymentVerificationMethod.MANUAL,
      notes: dto.notes,
      verificationData: dto.verificationData,
      isChecker,
    };

    // If checker, include maker info
    if (isChecker && typeof metadata === 'object' && metadata !== null && !Array.isArray(metadata) && 'makerVerification' in metadata) {
      verificationData['makerVerification'] = (metadata as any).makerVerification;
    }

    const updatedTransaction = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'COMPLETED',
        processedAt: new Date(),
        metadata: {
          ...metadata,
          verificationStatus: PaymentVerificationStatus.VERIFIED,
          verificationMethod: PaymentVerificationMethod.MANUAL,
          verification: verificationData,
        },
      },
    });

    // Process post-verification actions
    await this.processVerifiedPayment(updatedTransaction);

    // Notify user
    await this.notificationService.sendPaymentConfirmationNotification(
      transaction.userId,
      transaction.amount,
      transaction.reference,
    );

    this.logger.log(
      `Payment ${dto.reference} verified manually by ${verifiedBy}${isChecker ? ' (checker)' : ''}`,
    );

    return {
      transaction: updatedTransaction,
      message: 'Payment verified successfully',
    };
  }

  /**
   * Automatic verification via payment gateway webhook
   */
  async verifyPaymentAutomatically(
    reference: string,
    webhookData: any,
    provider: string = 'PAYMENT_GATEWAY',
  ) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { reference },
      include: {
        user: true,
        bid: true,
        auction: true,
      },
    });

    if (!transaction) {
      this.logger.warn(`Transaction not found for automatic verification: ${reference}`);
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== 'PENDING') {
      this.logger.warn(
        `Attempted automatic verification of non-pending transaction: ${reference}`,
      );
      return transaction; // Already processed
    }

    const metadata = transaction.metadata && typeof transaction.metadata === 'object' 
      ? transaction.metadata 
      : {};

    const updatedTransaction = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'COMPLETED',
        processedAt: new Date(),
        metadata: {
          ...metadata,
          verificationStatus: PaymentVerificationStatus.VERIFIED,
          verificationMethod: PaymentVerificationMethod.AUTOMATIC,
          verification: {
            verifiedAt: new Date().toISOString(),
            method: PaymentVerificationMethod.AUTOMATIC,
            provider,
            webhookData,
          },
        },
      },
    });

    // Process post-verification actions
    await this.processVerifiedPayment(updatedTransaction);

    // Notify user
    await this.notificationService.sendPaymentConfirmationNotification(
      transaction.userId,
      transaction.amount,
      transaction.reference,
    );

    this.logger.log(`Payment ${reference} verified automatically via ${provider}`);

    return updatedTransaction;
  }

  /**
   * Reject payment (admin only)
   */
  async rejectPayment(rejectedBy: string, dto: RejectPaymentDto) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { reference: dto.reference },
      include: { user: true },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== 'PENDING') {
      throw new BadRequestException('Can only reject pending transactions');
    }

    const metadata = transaction.metadata && typeof transaction.metadata === 'object' 
      ? transaction.metadata 
      : {};

    const updatedTransaction = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'FAILED',
        metadata: {
          ...metadata,
          verificationStatus: PaymentVerificationStatus.REJECTED,
          rejection: {
            rejectedBy,
            rejectedAt: new Date().toISOString(),
            reason: dto.reason,
          },
        },
      },
    });

    // Notify user
    await this.prisma.notification.create({
      data: {
        userId: transaction.userId,
        title: 'Payment Rejected',
        message: `Your payment of ₵${transaction.amount} (Ref: ${transaction.reference}) was rejected. Reason: ${dto.reason}`,
        type: 'PAYMENT_REJECTED',
        actionUrl: `/payments/transaction/${transaction.reference}`,
      },
    });

    this.logger.log(`Payment ${dto.reference} rejected by ${rejectedBy}`);

    return updatedTransaction;
  }

  /**
   * Get pending payments requiring verification
   */
  async getPendingVerifications(query: PaymentVerificationQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {
      status: 'PENDING',
    };

    // Filter by verification status in metadata
    if (query.status) {
      where.metadata = {
        path: ['verificationStatus'],
        equals: query.status,
      };
    }

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          bid: {
            include: {
              auction: {
                include: {
                  security: true,
                },
              },
            },
          },
          auction: {
            include: {
              security: true,
            },
          },
          bankAccount: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get payment verification details
   */
  async getVerificationDetails(reference: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { reference },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        bid: {
          include: {
            auction: {
              include: {
                security: true,
              },
            },
          },
        },
        auction: {
          include: {
            security: true,
          },
        },
        bankAccount: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    const metadata = transaction.metadata && typeof transaction.metadata === 'object' && !Array.isArray(transaction.metadata)
      ? transaction.metadata as Record<string, any>
      : {} as Record<string, any>;

    return {
      transaction,
      verificationStatus: metadata.verificationStatus || PaymentVerificationStatus.PENDING,
      verificationMethod: metadata.verificationMethod,
      paymentEvidence: metadata.paymentEvidence,
      verification: metadata.verification,
      makerVerification: metadata.makerVerification,
      rejection: metadata.rejection,
      requiresChecker: metadata.requiresChecker || false,
    };
  }

  /**
   * Process verified payment - update related entities
   */
  private async processVerifiedPayment(transaction: any) {
    // Update bid status if linked
    if (transaction.bidId) {
      await this.prisma.bid.update({
        where: { id: transaction.bidId },
        data: { status: 'PAID' },
      });
    }

    // Trigger settlement if applicable
    // This will be expanded when settlement service is integrated
    this.logger.log(`Processed verified payment for transaction ${transaction.reference}`);
  }

  /**
   * Notify admins of new payment evidence
   */
  private async notifyAdminsOfPaymentEvidence(transaction: any) {
    const admins = await this.prisma.user.findMany({
      where: {
        role: {
          in: ['ADMIN', 'SUPER_ADMIN'],
        },
      },
    });

    const notifications = admins.map((admin) => ({
      userId: admin.id,
      title: 'Payment Evidence Uploaded',
      message: `User ${transaction.user.email} uploaded payment evidence for transaction ${transaction.reference} (₵${transaction.amount})`,
      type: 'PAYMENT_EVIDENCE',
      actionUrl: `/admin/payments/verify/${transaction.reference}`,
    }));

    await this.prisma.notification.createMany({
      data: notifications,
    });
  }

  /**
   * Notify checkers for approval
   */
  private async notifyCheckersForApproval(transaction: any, makerId: string) {
    const checkers = await this.prisma.user.findMany({
      where: {
        role: {
          in: ['ADMIN', 'SUPER_ADMIN'],
        },
        id: {
          not: makerId, // Don't notify the maker
        },
      },
    });

    const notifications = checkers.map((checker) => ({
      userId: checker.id,
      title: 'Payment Verification Requires Checker Approval',
      message: `A payment of ₵${transaction.amount} (Ref: ${transaction.reference}) requires your approval as checker`,
      type: 'PAYMENT_CHECKER',
      actionUrl: `/admin/payments/verify/${transaction.reference}`,
    }));

    await this.prisma.notification.createMany({
      data: notifications,
    });
  }
}

