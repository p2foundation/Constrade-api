import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { TransactionType } from '@prisma/client';
import { AuditService, AuditAction } from '../common/services/audit.service';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private auditService: AuditService,
  ) {}

  async initiatePayment(userId: string, createPaymentDto: CreatePaymentDto) {
    const { amount, type, paymentMethod, bankAccountId, metadata } = createPaymentDto;

    // Validate user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate bank account if specified
    if (bankAccountId) {
      const bankAccount = await this.prisma.bankAccount.findFirst({
        where: {
          id: bankAccountId,
          userId,
        },
      });

      if (!bankAccount) {
        throw new NotFoundException('Bank account not found');
      }
    }

    // Generate unique transaction reference
    const reference = this.generateTransactionReference();

    // Create transaction record
    const transaction = await this.prisma.transaction.create({
      data: {
        userId,
        type,
        amount,
        reference,
        status: 'PENDING',
        description: this.getTransactionDescription(type),
        metadata: metadata || {},
        bankAccountId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        bankAccount: {
          select: {
            id: true,
            bankName: true,
            accountNumber: true,
          },
        },
      },
    });

    // Initiate payment based on method
    let paymentResult;
    switch (paymentMethod) {
      case 'MOBILE_MONEY':
        paymentResult = await this.initiateMobileMoneyPayment(transaction);
        break;
      case 'BANK_TRANSFER':
        paymentResult = await this.initiateBankTransfer(transaction);
        break;
      default:
        throw new BadRequestException('Invalid payment method');
    }

    // Audit log payment initiation
    await this.auditService.logPaymentOperation(userId, AuditAction.PAYMENT_INITIATE, transaction.id, {
      amount,
      type: type.toString(),
      status: 'PENDING',
      reference,
      metadata: {
        paymentMethod,
        bankAccountId,
      },
    });

    this.logger.log(`Initiated ${paymentMethod} payment of ₵${amount} for user ${userId}`);
    return {
      transaction,
      paymentResult,
    };
  }

  async confirmPayment(reference: string, paymentData: any) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { reference },
      include: {
        user: true,
        bid: true,
        auction: true,
        holding: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== 'PENDING') {
      throw new BadRequestException('Transaction is not in pending state');
    }

    // Update transaction status
    const updatedTransaction = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'COMPLETED',
        processedAt: new Date(),
        metadata: {
          ...(transaction.metadata && typeof transaction.metadata === 'object' ? transaction.metadata : {}),
          paymentConfirmation: paymentData,
        },
      },
    });

    // Process post-payment actions based on transaction type
    await this.processCompletedTransaction(updatedTransaction);

    // Send notification
    await this.notificationService.sendPaymentConfirmationNotification(
      transaction.userId,
      transaction.amount,
      transaction.reference,
    );

    // Audit log payment confirmation
    await this.auditService.logPaymentOperation(
      transaction.userId,
      AuditAction.PAYMENT_CONFIRM,
      transaction.id,
      {
        amount: transaction.amount,
        type: transaction.type.toString(),
        status: 'COMPLETED',
        reference,
        metadata: {
          paymentData,
          processedAt: new Date().toISOString(),
        },
      },
    );

    this.logger.log(`Confirmed payment ${reference} for user ${transaction.userId}`);
    return updatedTransaction;
  }

  async failPayment(reference: string, reason: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { reference },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    const updatedTransaction = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'FAILED',
        metadata: {
          ...(transaction.metadata && typeof transaction.metadata === 'object' ? transaction.metadata : {}),
          failureReason: reason,
        },
      },
    });

    this.logger.log(`Failed payment ${reference}: ${reason}`);
    return updatedTransaction;
  }

  async getUserTransactions(userId: string, status?: string) {
    return this.prisma.transaction.findMany({
      where: {
        userId,
        ...(status && { status }),
      },
      include: {
        security: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        bankAccount: {
          select: {
            id: true,
            bankName: true,
            accountNumber: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getTransactionByReference(reference: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { reference },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        security: true,
        bankAccount: true,
        bid: true,
        auction: true,
        holding: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async processRefund(transactionId: string, reason: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        user: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== 'COMPLETED') {
      throw new BadRequestException('Only completed transactions can be refunded');
    }

    // Create refund transaction
    const refundReference = this.generateTransactionReference();
    const refundTransaction = await this.prisma.transaction.create({
      data: {
        userId: transaction.userId,
        type: TransactionType.REFUND,
        amount: transaction.amount,
        reference: refundReference,
        status: 'PENDING',
        description: `Refund for transaction ${transaction.reference}`,
        metadata: {
          originalTransactionId: transaction.id,
          refundReason: reason,
        },
        bankAccountId: transaction.bankAccountId,
      },
    });

    // Process refund (in real implementation, this would integrate with payment provider)
    await this.confirmPayment(refundReference, { refundProcessed: true });

    this.logger.log(`Processed refund of ₵${transaction.amount} for transaction ${transaction.reference}`);
    return refundTransaction;
  }

  async getPaymentMethods() {
    return {
      mobileMoney: {
        providers: ['MTN', 'VODAFONE', 'AIRTELTIGO'],
        enabled: true,
        limits: {
          min: 1,
          max: 50000,
        },
      },
      bankTransfer: {
        enabled: true,
        limits: {
          min: 100,
          max: 10000000,
        },
        banks: [
          'GCB Bank',
          'Ecobank Ghana',
          'Standard Chartered Ghana',
          'Barclays Ghana',
          'CAL Bank',
          'Fidelity Bank',
          'Zenith Bank',
          'UBA Ghana',
          'Access Bank',
          'Guaranty Trust Bank',
        ],
      },
    };
  }

  async reconcilePayments() {
    // Get all pending payments older than 30 minutes
    const thirtyMinutesAgo = new Date();
    thirtyMinutesAgo.setMinutes(thirtyMinutesAgo.getMinutes() - 30);

    const pendingPayments = await this.prisma.transaction.findMany({
      where: {
        status: 'PENDING',
        createdAt: {
          lte: thirtyMinutesAgo,
        },
      },
      include: {
        user: true,
      },
    });

    const reconciliationResults: Array<{ reference: string; action: string; reason?: string }> = [];

    for (const payment of pendingPayments) {
      // Check payment status with external provider
      const paymentStatus = await this.checkExternalPaymentStatus(payment.reference);
      
      if (paymentStatus.status === 'SUCCESS') {
        await this.confirmPayment(payment.reference, paymentStatus);
        reconciliationResults.push({
          reference: payment.reference,
          action: 'CONFIRMED',
        });
      } else if (paymentStatus.status === 'FAILED') {
        await this.failPayment(payment.reference, paymentStatus.reason || 'Payment failed');
        reconciliationResults.push({
          reference: payment.reference,
          action: 'FAILED',
          reason: paymentStatus.reason || undefined,
        });
      }
    }

    this.logger.log(`Reconciled ${pendingPayments.length} pending payments`);
    return {
      processed: pendingPayments.length,
      results: reconciliationResults,
    };
  }

  private async initiateMobileMoneyPayment(transaction: any) {
    // In a real implementation, this would integrate with Hubtel/Paystack
    // For now, we'll simulate the payment initiation
    const paymentData = {
      provider: 'MTN', // Default provider
      phoneNumber: transaction.user.phone,
      amount: transaction.amount,
      reference: transaction.reference,
      callbackUrl: `${process.env.BASE_URL}/api/payments/webhook/mobile-money`,
    };

    return {
      status: 'INITIATED',
      provider: paymentData.provider,
      reference: transaction.reference,
      instructions: 'Please approve the payment request on your phone',
    };
  }

  private async initiateBankTransfer(transaction: any) {
    // Generate bank transfer instructions
    const paymentData = {
      accountName: 'Constant Capital Ghana Ltd',
      accountNumber: '1234567890',
      bankName: 'GCB Bank',
      amount: transaction.amount,
      reference: transaction.reference,
      description: `Payment for ${transaction.description}`,
    };

    return {
      status: 'PENDING_TRANSFER',
      bankDetails: paymentData,
      instructions: `Transfer ₵${transaction.amount} to the account below with reference ${transaction.reference}`,
    };
  }

  private async processCompletedTransaction(transaction: any) {
    switch (transaction.type) {
      case TransactionType.BID:
        // Update bid status to reflect payment
        if (transaction.bidId) {
          await this.prisma.bid.update({
            where: { id: transaction.bidId },
            data: { status: 'PAID' },
          });
        }
        break;
      
      case TransactionType.DEPOSIT:
        // Update user balance (if implementing balance system)
        break;
      
      case TransactionType.WITHDRAWAL:
        // Process withdrawal
        break;
      
      default:
        break;
    }
  }

  private async checkExternalPaymentStatus(reference: string) {
    // In a real implementation, this would check with the payment provider
    // For now, we'll simulate the check
    return {
      status: 'SUCCESS', // or 'FAILED'
      reason: null,
    };
  }

  private generateTransactionReference(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `GTD-${timestamp}-${random}`.toUpperCase();
  }

  private getTransactionDescription(type: TransactionType): string {
    const descriptions = {
      [TransactionType.DEPOSIT]: 'Account deposit',
      [TransactionType.WITHDRAWAL]: 'Account withdrawal',
      [TransactionType.BID]: 'Payment for auction bid',
      [TransactionType.REFUND]: 'Refund payment',
      [TransactionType.INTEREST_PAYMENT]: 'Interest payment',
      [TransactionType.MATURITY_PAYMENT]: 'Maturity payment',
      [TransactionType.FEE]: 'Service fee payment',
    };

    return descriptions[type] || 'Payment transaction';
  }

  async handleMobileMoneyWebhook(webhookData: any) {
    const { reference, status, transaction_id, amount } = webhookData;

    try {
      if (status === 'success') {
        // Use confirmPayment for backward compatibility
        // PaymentVerificationService will be called from controller
        await this.confirmPayment(reference, {
          providerTransactionId: transaction_id,
          webhookData,
          provider: 'MOBILE_MONEY',
        });
      } else {
        await this.failPayment(reference, `Mobile money payment failed: ${status}`);
      }

      return { received: true };
    } catch (error) {
      this.logger.error(`Failed to process mobile money webhook for ${reference}`, error);
      throw error;
    }
  }

  async handleBankTransferWebhook(webhookData: any) {
    const { reference, status, transaction_id, amount } = webhookData;

    try {
      if (status === 'success' || status === 'completed') {
        await this.confirmPayment(reference, {
          providerTransactionId: transaction_id,
          webhookData,
          provider: 'BANK_TRANSFER',
        });
      } else {
        await this.failPayment(reference, `Bank transfer failed: ${status}`);
      }

      return { received: true };
    } catch (error) {
      this.logger.error(`Failed to process bank transfer webhook for ${reference}`, error);
      throw error;
    }
  }

  async getPaymentStatistics() {
    const [
      totalTransactions,
      completedTransactions,
      pendingTransactions,
      failedTransactions,
      totalVolume,
    ] = await Promise.all([
      this.prisma.transaction.count(),
      this.prisma.transaction.count({ where: { status: 'COMPLETED' } }),
      this.prisma.transaction.count({ where: { status: 'PENDING' } }),
      this.prisma.transaction.count({ where: { status: 'FAILED' } }),
      this.prisma.transaction.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { amount: true },
      }),
    ]);

    return {
      totalTransactions,
      completedTransactions,
      pendingTransactions,
      failedTransactions,
      successRate: totalTransactions > 0 ? (completedTransactions / totalTransactions) * 100 : 0,
      totalVolume: totalVolume._sum.amount || 0,
    };
  }
}
