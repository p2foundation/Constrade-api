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
  @IsString()
  reference: string;

  @IsEnum(PaymentVerificationMethod)
  method: PaymentVerificationMethod;

  @IsOptional()
  @IsString()
  verifiedBy?: string; // Admin user ID

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsObject()
  verificationData?: {
    bankReference?: string;
    transactionId?: string;
    amount?: number;
    paymentDate?: string;
    [key: string]: any;
  };

  @IsOptional()
  @IsBoolean()
  requiresChecker?: boolean; // For maker-checker workflow
}

export class RejectPaymentDto {
  @IsString()
  reference: string;

  @IsString()
  reason: string;

  @IsOptional()
  @IsString()
  rejectedBy?: string;
}

export class UploadPaymentEvidenceDto {
  @IsString()
  reference: string;

  @IsString()
  evidenceType: 'RECEIPT' | 'SCREENSHOT' | 'BANK_STATEMENT' | 'OTHER';

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  fileUrl?: string; // URL to uploaded file
}

export class PaymentVerificationQueryDto {
  @IsOptional()
  @IsEnum(PaymentVerificationStatus)
  status?: PaymentVerificationStatus;

  @IsOptional()
  @IsEnum(PaymentVerificationMethod)
  method?: PaymentVerificationMethod;

  @IsOptional()
  @IsNumber()
  page?: number;

  @IsOptional()
  @IsNumber()
  limit?: number;
}

