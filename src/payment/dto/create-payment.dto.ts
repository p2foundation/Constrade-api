import { IsString, IsNumber, IsEnum, Min, Max, IsOptional, IsObject } from 'class-validator';
import { TransactionType } from '@prisma/client';

export class CreatePaymentDto {
  @IsNumber()
  @Min(1)
  @Max(10000000)
  amount: number;

  @IsEnum(TransactionType)
  type: TransactionType;

  @IsString()
  paymentMethod: string; // MOBILE_MONEY, BANK_TRANSFER

  @IsOptional()
  @IsString()
  bankAccountId?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
