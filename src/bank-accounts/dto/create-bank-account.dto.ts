import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateBankAccountDto {
  @ApiProperty({ description: 'Name of the bank', example: 'Ghana Commercial Bank' })
  @IsString()
  bankName: string;

  @ApiProperty({ description: 'Account holder name', example: 'Kwame Asante' })
  @IsString()
  accountName: string;

  @ApiProperty({ description: 'Bank account number', example: '1234567890' })
  @IsString()
  accountNumber: string;

  @ApiPropertyOptional({ description: 'Bank branch/sort code', example: '040100' })
  @IsOptional()
  @IsString()
  branchCode?: string;
}
