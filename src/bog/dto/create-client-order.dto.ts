import { IsString, IsNumber, IsEnum, IsOptional, Min, IsBoolean } from 'class-validator';
import { BidType } from '@prisma/client';

/**
 * DTO for retail/institutional client order capture
 * Implements Step 2 of BoG compliance flow
 */
export class CreateClientOrderDto {
  @IsString()
  auctionId: string;

  @IsString()
  securityCode: string;

  @IsEnum(BidType)
  bidType: BidType; // COMPETITIVE or NON_COMPETITIVE

  @IsNumber()
  @Min(100)
  amount: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  yield?: number; // Required for COMPETITIVE bids

  @IsString()
  csdAccountNumber: string; // Client's CSD account

  @IsString()
  paymentMethod: string; // bank_debit, wallet, standing_instruction

  @IsOptional()
  @IsString()
  settlementBankAccount?: string;

  @IsOptional()
  @IsBoolean()
  autoEarmarkFunds?: boolean; // Auto-earmark funds if available
}
