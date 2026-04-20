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

@ApiTags('Payment Verification')
@Controller('payments/verification')
export class PaymentVerificationController {
  constructor(
    private readonly paymentVerificationService: PaymentVerificationService,
  ) {}

  /**
   * Upload payment evidence (users)
   */
  @Post('evidence/upload')
  @ApiOperation({ summary: 'Upload payment evidence', description: 'Upload receipt or bank statement as payment evidence' })
  @ApiResponse({ status: 201, description: 'Evidence uploaded' })
  @ApiBearerAuth()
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
  @ApiOperation({ summary: 'Verify payment manually (Admin)', description: 'Manually verify a payment as the maker in maker-checker workflow' })
  @ApiResponse({ status: 200, description: 'Payment verified' })
  @ApiBearerAuth()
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
  @ApiOperation({ summary: 'Checker approval (Admin)', description: 'Approve payment as checker in maker-checker workflow' })
  @ApiResponse({ status: 200, description: 'Payment approved by checker' })
  @ApiBearerAuth()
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
  @ApiOperation({ summary: 'Automatic verification webhook', description: 'Webhook endpoint for automatic payment verification from payment providers' })
  @ApiResponse({ status: 200, description: 'Verification processed' })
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
  @ApiOperation({ summary: 'Reject payment (Admin)', description: 'Reject a payment with a reason' })
  @ApiResponse({ status: 200, description: 'Payment rejected' })
  @ApiBearerAuth()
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
  @ApiOperation({ summary: 'Get pending verifications (Admin)', description: 'Get all payments pending verification' })
  @ApiResponse({ status: 200, description: 'List of pending verifications' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getPendingVerifications(@Query() query: PaymentVerificationQueryDto) {
    return this.paymentVerificationService.getPendingVerifications(query);
  }

  /**
   * Get verification details
   */
  @Get('details/:reference')
  @ApiOperation({ summary: 'Get verification details', description: 'Get verification details for a specific payment reference' })
  @ApiResponse({ status: 200, description: 'Verification details' })
  @ApiBearerAuth()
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

