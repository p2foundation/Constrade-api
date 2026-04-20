import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsDate, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for CSD settlement instruction generation
 * Implements Step 6 of BoG compliance flow
 */

class SettlementInstructionItem {
  @ApiProperty({ description: 'Allotment ID from auction results', example: 'ALT-2025-001234' })
  @IsString()
  allotmentId: string;

  @ApiProperty({ description: 'Investor identifier', example: 'GHA-123456789-0' })
  @IsString()
  investorId: string;

  @ApiProperty({ description: 'CSD account number', example: 'CSD-2025-001234' })
  @IsString()
  csdAccountNumber: string;

  @ApiProperty({ description: 'Security code', example: 'TB091-2025-11' })
  @IsString()
  securityCode: string;

  @ApiProperty({ description: 'Face value amount in GHS', example: 50000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ description: 'Cash settlement amount in GHS', example: 48625.50 })
  @IsNumber()
  cashAmount: number;

  @ApiProperty({ description: 'Settlement bank account number', example: '1234567890' })
  @IsString()
  settlementBankAccount: string;

  @ApiProperty({ description: 'Unique settlement reference', example: 'STL-2025-001234' })
  @IsString()
  reference: string; // Unique settlement reference
}

export class CreateSettlementInstructionDto {
  @ApiProperty({ description: 'Settlement date', example: '2025-11-28T00:00:00.000Z', format: 'date-time' })
  @IsDate()
  @Type(() => Date)
  settlementDate: Date;

  @ApiProperty({ description: 'CSD batch identifier', example: 'CSD-BATCH-2025-001' })
  @IsString()
  csdBatchId: string; // CSD batch identifier

  @ApiProperty({ description: 'List of settlement instructions', type: [SettlementInstructionItem] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SettlementInstructionItem)
  instructions: SettlementInstructionItem[];

  @ApiProperty({ description: 'Primary Dealer code', example: 'PD-GCB-001' })
  @IsString()
  pdCode: string;
}
