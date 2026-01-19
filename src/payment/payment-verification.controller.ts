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
import { PaymentVerificationService } from './payment-verification.service';
import {
  VerifyPaymentDto,
  RejectPaymentDto,
  UploadPaymentEvidenceDto,
  PaymentVerificationQueryDto,
} from './dto/verify-payment.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { Public } from '../common/decorators/public.decorator';

@Controller('payments/verification')
export class PaymentVerificationController {
  constructor(
    private readonly paymentVerificationService: PaymentVerificationService,
  ) {}

  /**
   * Upload payment evidence (users)
   */
  @Post('evidence/upload')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  uploadPaymentEvidence(
    @GetCurrentUserId() userId: string,
    @Body() dto: UploadPaymentEvidenceDto,
  ) {
    return this.paymentVerificationService.uploadPaymentEvidence(userId, dto);
  }

  /**
   * Manual verification by admin (maker)
   */
  @Post('verify/manual')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  verifyPaymentManually(
    @GetCurrentUserId() verifiedBy: string,
    @Body() dto: VerifyPaymentDto,
  ) {
    return this.paymentVerificationService.verifyPaymentManually(
      verifiedBy,
      dto,
      false, // Maker
    );
  }

  /**
   * Checker approval (for maker-checker workflow)
   */
  @Post('verify/checker')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  approveAsChecker(
    @GetCurrentUserId() checkerId: string,
    @Body() dto: VerifyPaymentDto,
  ) {
    return this.paymentVerificationService.verifyPaymentManually(
      checkerId,
      dto,
      true, // Checker
    );
  }

  /**
   * Automatic verification via webhook (public endpoint)
   */
  @Public()
  @Post('verify/automatic')
  @HttpCode(HttpStatus.OK)
  verifyPaymentAutomatically(
    @Body('reference') reference: string,
    @Body('webhookData') webhookData: any,
    @Body('provider') provider?: string,
    @Headers('x-webhook-secret') webhookSecret?: string,
  ) {
    this.validateWebhookSecret(webhookSecret);
    return this.paymentVerificationService.verifyPaymentAutomatically(
      reference,
      webhookData,
      provider,
    );
  }

  /**
   * Reject payment (admin only)
   */
  @Post('reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  rejectPayment(
    @GetCurrentUserId() rejectedBy: string,
    @Body() dto: RejectPaymentDto,
  ) {
    return this.paymentVerificationService.rejectPayment(rejectedBy, dto);
  }

  /**
   * Get pending verifications (admin)
   */
  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getPendingVerifications(@Query() query: PaymentVerificationQueryDto) {
    return this.paymentVerificationService.getPendingVerifications(query);
  }

  /**
   * Get verification details
   */
  @Get('details/:reference')
  @UseGuards(JwtAuthGuard)
  getVerificationDetails(@Param('reference') reference: string) {
    return this.paymentVerificationService.getVerificationDetails(reference);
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

