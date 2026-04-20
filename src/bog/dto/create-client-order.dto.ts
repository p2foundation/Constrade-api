import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsEnum, IsOptional, Min, IsBoolean } from 'class-validator';
import { BidType } from '@prisma/client';

/**
 * DTO for retail/institutional client order capture
 * Implements Step 2 of BoG compliance flow
 */
export class CreateClientOrderDto {
  @ApiProperty({ description: 'Auction ID to place order on', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  auctionId: string;

  @ApiProperty({ description: 'Security code', example: 'TB091-2025-11' })
  @IsString()
  securityCode: string;

  @ApiProperty({ description: 'Bid type', example: 'COMPETITIVE', enum: ['COMPETITIVE', 'NON_COMPETITIVE'] })
  @IsEnum(BidType)
  bidType: BidType; // COMPETITIVE or NON_COMPETITIVE

  @ApiProperty({ description: 'Order amount in GHS', example: 50000, minimum: 100 })
  @IsNumber()
  @Min(100)
  amount: number;

  @ApiPropertyOptional({ description: 'Yield percentage (required for COMPETITIVE bids)', example: 28.50, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  yield?: number; // Required for COMPETITIVE bids

  @ApiProperty({ description: "Client's CSD account number", example: 'CSD-2025-001234' })
  @IsString()
  csdAccountNumber: string; // Client's CSD account

  @ApiProperty({ description: 'Payment method', example: 'bank_debit', enum: ['bank_debit', 'wallet', 'standing_instruction'] })
  @IsString()
  paymentMethod: string; // bank_debit, wallet, standing_instruction

  @ApiPropertyOptional({ description: 'Bank account for settlement', example: '1234567890' })
  @IsOptional()
  @IsString()
  settlementBankAccount?: string;

  @ApiPropertyOptional({ description: 'Auto-earmark funds if available in wallet', example: true })
  @IsOptional()
  @IsBoolean()
  autoEarmarkFunds?: boolean; // Auto-earmark funds if available
}
