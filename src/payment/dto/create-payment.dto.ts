import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsEnum, Min, Max, IsOptional, IsObject } from 'class-validator';
import { TransactionType } from '@prisma/client';

export class CreatePaymentDto {
  @ApiProperty({ description: 'Payment amount in GHS', example: 50000, minimum: 1, maximum: 10000000 })
  @IsNumber()
  @Min(1)
  @Max(10000000)
  amount: number;

  @ApiProperty({ description: 'Transaction type', example: 'DEPOSIT', enum: ['DEPOSIT', 'WITHDRAWAL', 'BID_PAYMENT', 'SETTLEMENT', 'REFUND'] })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ description: 'Payment method', example: 'MOBILE_MONEY', enum: ['MOBILE_MONEY', 'BANK_TRANSFER'] })
  @IsString()
  paymentMethod: string; // MOBILE_MONEY, BANK_TRANSFER

  @ApiPropertyOptional({ description: 'Bank account ID for bank transfers', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsOptional()
  @IsString()
  bankAccountId?: string;

  @ApiPropertyOptional({ description: 'Additional payment metadata', example: { auctionId: 'auc-001', bidReference: 'BID-2025-001234' } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
