import { IsString, IsOptional, IsDateString, IsArray, IsEnum } from 'class-validator';

export enum ContractType {
  BID_CONFIRMATION = 'BID_CONFIRMATION',
  TRADE_CONFIRMATION = 'TRADE_CONFIRMATION',
  ALLOCATION_NOTICE = 'ALLOCATION_NOTICE',
  SETTLEMENT_AGREEMENT = 'SETTLEMENT_AGREEMENT',
  ACCOUNT_STATEMENT = 'ACCOUNT_STATEMENT'
}

export enum ReportType {
  TRANSACTION_HISTORY = 'TRANSACTION_HISTORY',
  COMPLIANCE_REPORT = 'COMPLIANCE_REPORT',
  USER_ACTIVITY = 'USER_ACTIVITY',
  AUCTION_SUMMARY = 'AUCTION_SUMMARY',
  FINANCIAL_STATEMENT = 'FINANCIAL_STATEMENT'
}

export class GenerateContractDto {
  @IsString()
  transactionId: string;

  @IsEnum(ContractType)
  contractType: ContractType;

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsOptional()
  customFields?: Record<string, any>;
}

export class TransactionReportDto {
  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userIds?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  transactionTypes?: string[];

  @IsOptional()
  @IsEnum(ReportType)
  reportType?: ReportType;

  @IsOptional()
  @IsString()
  format?: 'PDF' | 'EXCEL' | 'CSV';
}

export class ComplianceReportDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  riskLevels?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  complianceFlags?: string[];
}

export class BatchContractDto {
  @IsArray()
  @IsString({ each: true })
  transactionIds: string[];

  @IsEnum(ContractType)
  contractType: ContractType;

  @IsOptional()
  @IsString()
  templateId?: string;
}
