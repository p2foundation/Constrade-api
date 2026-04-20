import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Patch,
  Headers,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { PaymentVerificationService } from './payment-verification.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly paymentVerificationService: PaymentVerificationService,
  ) {}

  @Post('initiate')
  @ApiOperation({ summary: 'Initiate payment', description: 'Initiate a new payment via mobile money or bank transfer' })
  @ApiResponse({ status: 201, description: 'Payment initiated successfully' })
  @HttpCode(HttpStatus.CREATED)
  initiatePayment(
    @Body() createPaymentDto: CreatePaymentDto,
    @GetCurrentUserId() userId: string,
  ) {
    return this.paymentService.initiatePayment(userId, createPaymentDto);
  }

  @Get('methods')
  @ApiOperation({ summary: 'Get payment methods', description: 'Get available payment methods (Mobile Money, Bank Transfer)' })
  @ApiResponse({ status: 200, description: 'List of available payment methods' })
  getPaymentMethods() {
    return this.paymentService.getPaymentMethods();
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get user transactions', description: 'Get payment transactions for the authenticated user' })
  @ApiResponse({ status: 200, description: 'List of user transactions' })
  getUserTransactions(
    @GetCurrentUserId() userId: string,
    @Query('status') status?: string,
  ) {
    return this.paymentService.getUserTransactions(userId, status);
  }

  @Get('transaction/:reference')
  @ApiOperation({ summary: 'Get transaction by reference', description: 'Get a specific transaction by its reference number' })
  @ApiResponse({ status: 200, description: 'Transaction details' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  getTransactionByReference(@Param('reference') reference: string) {
    return this.paymentService.getTransactionByReference(reference);
  }

  @Post('transaction/:transactionId/refund')
  @ApiOperation({ summary: 'Process refund (Admin)', description: 'Process a refund for a completed transaction' })
  @ApiResponse({ status: 200, description: 'Refund processed successfully' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  processRefund(
    @Param('transactionId') transactionId: string,
    @Body('reason') reason: string,
  ) {
    return this.paymentService.processRefund(transactionId, reason);
  }

  @Post('reconcile')
  @ApiOperation({ summary: 'Reconcile payments (Admin)', description: 'Trigger payment reconciliation process' })
  @ApiResponse({ status: 200, description: 'Reconciliation completed' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  reconcilePayments() {
    return this.paymentService.reconcilePayments();
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get payment statistics (Admin)', description: 'Get payment volume and status statistics' })
  @ApiResponse({ status: 200, description: 'Payment statistics' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getPaymentStatistics() {
    return this.paymentService.getPaymentStatistics();
  }

  // Webhook endpoints (public) - route to verification service for automatic verification
  @Public()
  @Post('webhook/mobile-money')
  @ApiOperation({ summary: 'Mobile money webhook', description: 'Webhook endpoint for mobile money payment gateway callbacks' })
  @ApiResponse({ status: 200, description: 'Webhook received' })
  @HttpCode(HttpStatus.OK)
  async handleMobileMoneyWebhook(
    @Body() webhookData: any,
    @Headers('x-webhook-secret') webhookSecret?: string,
  ) {
    this.validateWebhookSecret(webhookSecret);
    const { reference, status, transaction_id } = webhookData;

    if (status === 'success') {
      // Use automatic verification service
      try {
        await this.paymentVerificationService.verifyPaymentAutomatically(
          reference,
          webhookData,
          'MOBILE_MONEY',
        );
      } catch (error) {
        // Fallback to old method if verification service fails
        return this.paymentService.handleMobileMoneyWebhook(webhookData);
      }
    } else {
      await this.paymentService.failPayment(reference, `Mobile money payment failed: ${status}`);
    }

    return { received: true };
  }

  @Public()
  @Post('webhook/bank-transfer')
  @ApiOperation({ summary: 'Bank transfer webhook', description: 'Webhook endpoint for bank transfer payment gateway callbacks' })
  @ApiResponse({ status: 200, description: 'Webhook received' })
  @HttpCode(HttpStatus.OK)
  async handleBankTransferWebhook(
    @Body() webhookData: any,
    @Headers('x-webhook-secret') webhookSecret?: string,
  ) {
    this.validateWebhookSecret(webhookSecret);
    const { reference, status, transaction_id } = webhookData;

    if (status === 'success' || status === 'completed') {
      // Use automatic verification service
      try {
        await this.paymentVerificationService.verifyPaymentAutomatically(
          reference,
          webhookData,
          'BANK_TRANSFER',
        );
      } catch (error) {
        // Fallback to old method if verification service fails
        return this.paymentService.handleBankTransferWebhook(webhookData);
      }
    } else {
      await this.paymentService.failPayment(reference, `Bank transfer failed: ${status}`);
    }

    return { received: true };
  }

  // Admin endpoints for payment confirmation
  @Post('confirm/:reference')
  @ApiOperation({ summary: 'Confirm payment (Admin)', description: 'Manually confirm a pending payment' })
  @ApiResponse({ status: 200, description: 'Payment confirmed' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  confirmPayment(
    @Param('reference') reference: string,
    @Body() paymentData: any,
  ) {
    return this.paymentService.confirmPayment(reference, paymentData);
  }

  @Post('fail/:reference')
  @ApiOperation({ summary: 'Fail payment (Admin)', description: 'Mark a payment as failed with a reason' })
  @ApiResponse({ status: 200, description: 'Payment marked as failed' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  failPayment(
    @Param('reference') reference: string,
    @Body('reason') reason: string,
  ) {
    return this.paymentService.failPayment(reference, reason);
  }

  private validateWebhookSecret(secret?: string) {
    const expected = process.env.PAYMENT_WEBHOOK_SECRET;
    if (!expected) {
      return;
    }
    if (!secret || secret !== expected) {
      throw new ForbiddenException('Invalid webhook secret');
    }
  }
}
