import { IsString, IsNumber, IsDate, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for CSD settlement instruction generation
 * Implements Step 6 of BoG compliance flow
 */

class SettlementInstructionItem {
  @IsString()
  allotmentId: string;

  @IsString()
  investorId: string;

  @IsString()
  csdAccountNumber: string;

  @IsString()
  securityCode: string;

  @IsNumber()
  amount: number;

  @IsNumber()
  cashAmount: number;

  @IsString()
  settlementBankAccount: string;

  @IsString()
  reference: string; // Unique settlement reference
}

export class CreateSettlementInstructionDto {
  @IsDate()
  @Type(() => Date)
  settlementDate: Date;

  @IsString()
  csdBatchId: string; // CSD batch identifier

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SettlementInstructionItem)
  instructions: SettlementInstructionItem[];

  @IsString()
  pdCode: string;
}
