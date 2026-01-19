import { IsString, IsOptional } from 'class-validator';

export class CreateBankAccountDto {
  @IsString()
  bankName: string;

  @IsString()
  accountName: string;

  @IsString()
  accountNumber: string;

  @IsOptional()
  @IsString()
  branchCode?: string;
}
