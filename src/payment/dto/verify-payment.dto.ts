import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsNumber, IsObject, IsBoolean } from 'class-validator';

export enum PaymentVerificationMethod {
  MANUAL = 'MANUAL', // Admin manually verified
  AUTOMATIC = 'AUTOMATIC', // Gateway webhook verified
  RECONCILIATION = 'RECONCILIATION', // Bank reconciliation
}

export enum PaymentVerificationStatus {
  PENDING = 'PENDING', // Awaiting verification
  VERIFIED = 'VERIFIED', // Payment verified
  REJECTED = 'REJECTED', // Payment rejected
  DISPUTED = 'DISPUTED', // Under dispute
}

export class VerifyPaymentDto {
  @ApiProperty({ description: 'Payment reference number', example: 'PAY-2025-001234' })
  @IsString()
  reference: string;

  @ApiProperty({ description: 'Verification method', example: 'MANUAL', enum: PaymentVerificationMethod })
  @IsEnum(PaymentVerificationMethod)
  method: PaymentVerificationMethod;

  @ApiPropertyOptional({ description: 'Admin user ID who verified', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsOptional()
  @IsString()
  verifiedBy?: string; // Admin user ID

  @ApiPropertyOptional({ description: 'Verification notes', example: 'Bank statement confirmed deposit on 2025-11-26' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Additional verification data from bank or gateway',
    example: { bankReference: 'BNK-REF-001', transactionId: 'TXN-001', amount: 50000, paymentDate: '2025-11-26' },
  })
  @IsOptional()
  @IsObject()
  verificationData?: {
    bankReference?: string;
    transactionId?: string;
    amount?: number;
    paymentDate?: string;
    [key: string]: any;
  };

  @ApiPropertyOptional({ description: 'Whether this requires a second approver (maker-checker)', example: false })
  @IsOptional()
  @IsBoolean()
  requiresChecker?: boolean; // For maker-checker workflow
}

export class RejectPaymentDto {
  @ApiProperty({ description: 'Payment reference number', example: 'PAY-2025-001234' })
  @IsString()
  reference: string;

  @ApiProperty({ description: 'Reason for rejection', example: 'Amount does not match bank statement' })
  @IsString()
  reason: string;

  @ApiPropertyOptional({ description: 'Admin user ID who rejected', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsOptional()
  @IsString()
  rejectedBy?: string;
}

export class UploadPaymentEvidenceDto {
  @ApiProperty({ description: 'Payment reference number', example: 'PAY-2025-001234' })
  @IsString()
  reference: string;

  @ApiProperty({ description: 'Type of evidence', example: 'RECEIPT', enum: ['RECEIPT', 'SCREENSHOT', 'BANK_STATEMENT', 'OTHER'] })
  @IsString()
  evidenceType: 'RECEIPT' | 'SCREENSHOT' | 'BANK_STATEMENT' | 'OTHER';

  @ApiPropertyOptional({ description: 'Description of the evidence', example: 'Mobile money receipt for GHS 50,000 deposit' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'URL to uploaded evidence file', example: 'https://storage.example.com/evidence/receipt-abc123.pdf' })
  @IsOptional()
  @IsString()
  fileUrl?: string; // URL to uploaded file
}

export class PaymentVerificationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by verification status', example: 'PENDING', enum: PaymentVerificationStatus })
  @IsOptional()
  @IsEnum(PaymentVerificationStatus)
  status?: PaymentVerificationStatus;

  @ApiPropertyOptional({ description: 'Filter by verification method', example: 'MANUAL', enum: PaymentVerificationMethod })
  @IsOptional()
  @IsEnum(PaymentVerificationMethod)
  method?: PaymentVerificationMethod;

  @ApiPropertyOptional({ description: 'Page number', example: 1 })
  @IsOptional()
  @IsNumber()
  page?: number;

  @ApiPropertyOptional({ description: 'Items per page', example: 20 })
  @IsOptional()
  @IsNumber()
  limit?: number;
}

