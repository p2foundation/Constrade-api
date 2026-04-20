import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiProperty({ description: 'Transaction ID to generate contract for', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  transactionId: string;

  @ApiProperty({ description: 'Type of contract to generate', example: 'BID_CONFIRMATION', enum: ContractType })
  @IsEnum(ContractType)
  contractType: ContractType;

  @ApiPropertyOptional({ description: 'Template ID for custom contract format', example: 'tmpl-001' })
  @IsOptional()
  @IsString()
  templateId?: string;

  @ApiPropertyOptional({ description: 'Custom fields to include in the contract', example: { investorName: 'Kwame Asante', specialTerms: 'Early settlement' } })
  @IsOptional()
  customFields?: Record<string, any>;
}

export class TransactionReportDto {
  @ApiProperty({ description: 'Report start date', example: '2025-01-01', format: 'date' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'Report end date', example: '2025-12-31', format: 'date' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ description: 'Filter by specific user IDs', example: ['123e4567-e89b-12d3-a456-426614174000'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userIds?: string[];

  @ApiPropertyOptional({ description: 'Filter by transaction types', example: ['BID', 'TRADE', 'SETTLEMENT'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  transactionTypes?: string[];

  @ApiPropertyOptional({ description: 'Type of report', example: 'TRANSACTION_HISTORY', enum: ReportType })
  @IsOptional()
  @IsEnum(ReportType)
  reportType?: ReportType;

  @ApiPropertyOptional({ description: 'Output format', example: 'PDF', enum: ['PDF', 'EXCEL', 'CSV'] })
  @IsOptional()
  @IsString()
  format?: 'PDF' | 'EXCEL' | 'CSV';
}

export class ComplianceReportDto {
  @ApiPropertyOptional({ description: 'Report start date', example: '2025-01-01', format: 'date' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Report end date', example: '2025-12-31', format: 'date' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Filter by user ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({ description: 'Filter by risk levels', example: ['HIGH', 'CRITICAL'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  riskLevels?: string[];

  @ApiPropertyOptional({ description: 'Filter by compliance flags', example: ['PEP', 'SANCTIONS'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  complianceFlags?: string[];
}

export class BatchContractDto {
  @ApiProperty({ description: 'List of transaction IDs to generate contracts for', example: ['txn-001', 'txn-002', 'txn-003'], type: [String] })
  @IsArray()
  @IsString({ each: true })
  transactionIds: string[];

  @ApiProperty({ description: 'Type of contract to generate for all transactions', example: 'TRADE_CONFIRMATION', enum: ContractType })
  @IsEnum(ContractType)
  contractType: ContractType;

  @ApiPropertyOptional({ description: 'Template ID for custom contract format', example: 'tmpl-001' })
  @IsOptional()
  @IsString()
  templateId?: string;
}
