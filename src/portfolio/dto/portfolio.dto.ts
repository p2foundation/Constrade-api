import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, IsNotEmpty, Min, Max, IsDate } from 'class-validator';

export class HoldingDto {
  @ApiProperty({
    description: 'Holding ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User ID who owns the holding',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  userId: string;

  @ApiProperty({
    description: 'Security information',
    type: 'object',
    additionalProperties: false,
    example: {
      id: '123e4567-e89b-12d3-a456-426614174002',
      name: '91-Day Treasury Bill',
      code: 'TB091',
      type: 'TREASURY_BILL',
      faceValue: 1000,
    },
  })
  security: {
    id: string;
    name: string;
    code: string;
    type: string;
    faceValue: number;
  };

  @ApiProperty({
    description: 'Holding amount in Ghana Cedis (GHS)',
    example: 50000,
  })
  amount: number;

  @ApiProperty({
    description: 'Purchase date',
    example: '2025-11-26T10:30:00.000Z',
    format: 'date-time',
  })
  purchaseDate: Date;

  @ApiProperty({
    description: 'Maturity date',
    example: '2026-02-26T00:00:00.000Z',
    format: 'date-time',
  })
  maturityDate: Date;

  @ApiPropertyOptional({
    description: 'Coupon rate (for bonds)',
    example: 18.5,
  })
  couponRate?: number;

  @ApiPropertyOptional({
    description: 'Next coupon payment date (for bonds)',
    example: '2025-12-26T00:00:00.000Z',
    format: 'date-time',
  })
  nextCouponDate?: Date;

  @ApiProperty({
    description: 'Is holding matured',
    example: false,
  })
  isMatured: boolean;

  @ApiProperty({
    description: 'Is holding redeemed',
    example: false,
  })
  isRedeemed: boolean;

  @ApiProperty({
    description: 'Current market value in GHS',
    example: 51250,
  })
  marketValue: number;

  @ApiProperty({
    description: 'Unrealized profit/loss in GHS',
    example: 1250,
  })
  unrealizedPnL: number;

  @ApiProperty({
    description: 'Yield to maturity percentage',
    example: 28.75,
  })
  yieldToMaturity: number;

  @ApiProperty({
    description: 'Days to maturity',
    example: 92,
  })
  daysToMaturity: number;

  @ApiProperty({
    description: 'Holding creation date',
    example: '2025-11-26T10:30:00.000Z',
    format: 'date-time',
  })
  createdAt: Date;
}

export class TransactionDto {
  @ApiProperty({
    description: 'Transaction ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Transaction type',
    example: 'PURCHASE',
    enum: ['PURCHASE', 'SALE', 'REDEMPTION', 'COUPON_PAYMENT', 'DEPOSIT', 'WITHDRAWAL'],
  })
  type: string;

  @ApiProperty({
    description: 'Transaction amount in GHS',
    example: 50000,
  })
  amount: number;

  @ApiProperty({
    description: 'Transaction reference number',
    example: 'TXN-2025-0001234',
  })
  reference: string;

  @ApiProperty({
    description: 'Transaction status',
    example: 'COMPLETED',
    enum: ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'],
  })
  status: string;

  @ApiPropertyOptional({
    description: 'Transaction description',
    example: 'Purchase of 91-Day Treasury Bill',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'Associated security information',
    type: 'object',
    additionalProperties: false,
  })
  security?: {
    id: string;
    name: string;
    code: string;
    type: string;
  };

  @ApiPropertyOptional({
    description: 'Transaction date',
    example: '2025-11-26T10:30:00.000Z',
    format: 'date-time',
  })
  processedAt?: Date;

  @ApiProperty({
    description: 'Transaction creation date',
    example: '2025-11-26T10:30:00.000Z',
    format: 'date-time',
  })
  createdAt: Date;
}

export class PortfolioSummaryDto {
  @ApiProperty({
    description: 'Total portfolio value in GHS',
    example: 250000,
  })
  totalValue: number;

  @ApiProperty({
    description: 'Total invested amount in GHS',
    example: 245000,
  })
  totalInvested: number;

  @ApiProperty({
    description: 'Total profit/loss in GHS',
    example: 5000,
  })
  totalPnL: number;

  @ApiProperty({
    description: 'Portfolio return percentage',
    example: 2.04,
  })
  returnPercentage: number;

  @ApiProperty({
    description: 'Number of holdings',
    example: 5,
  })
  holdingsCount: number;

  @ApiProperty({
    description: 'Number of transactions',
    example: 12,
  })
  transactionsCount: number;

  @ApiProperty({
    description: 'Average yield to maturity',
    example: 28.5,
  })
  averageYield: number;

  @ApiProperty({
    description: 'Portfolio duration in years',
    example: 0.25,
  })
  duration: number;

  @ApiProperty({
    description: 'Portfolio allocation by security type',
    type: 'object',
    additionalProperties: true,
    example: {
      TREASURY_BILL: 150000,
      TREASURY_BOND: 100000,
      FIXED_RATE_BOND: 0,
      FLOATING_RATE_NOTE: 0,
    },
  })
  allocationByType: Record<string, number>;

  @ApiProperty({
    description: 'Maturity breakdown by period',
    type: 'object',
    additionalProperties: true,
    example: {
      '0-3 months': 100000,
      '3-6 months': 75000,
      '6-12 months': 50000,
      '1-3 years': 25000,
      '3+ years': 0,
    },
  })
  maturityBreakdown: Record<string, number>;
}

export class PerformanceDto {
  @ApiProperty({
    description: 'Period',
    example: '1M',
    enum: ['1D', '1W', '1M', '3M', '6M', '1Y', 'ALL'],
  })
  period: string;

  @ApiProperty({
    description: 'Start value in GHS',
    example: 245000,
  })
  startValue: number;

  @ApiProperty({
    description: 'End value in GHS',
    example: 250000,
  })
  endValue: number;

  @ApiProperty({
    description: 'Return amount in GHS',
    example: 5000,
  })
  return: number;

  @ApiProperty({
    description: 'Return percentage',
    example: 2.04,
  })
  returnPercentage: number;

  @ApiProperty({
    description: 'Annualized return percentage',
    example: 24.48,
  })
  annualizedReturn: number;

  @ApiProperty({
    description: 'Volatility percentage',
    example: 8.5,
  })
  volatility: number;

  @ApiProperty({
    description: 'Sharpe ratio',
    example: 2.88,
  })
  sharpeRatio: number;

  @ApiProperty({
    description: 'Maximum drawdown percentage',
    example: -1.2,
  })
  maxDrawdown: number;

  @ApiProperty({
    description: 'Daily performance data points',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        date: { type: 'string', format: 'date', example: '2025-11-26' },
        value: { type: 'number', example: 250000 },
        return: { type: 'number', example: 0.5 },
      },
    },
  })
  dailyData: Array<{
    date: string;
    value: number;
    return: number;
  }>;
}

// Response DTOs
export class PortfolioListResponseDto {
  @ApiProperty({
    description: 'List of holdings',
    type: [HoldingDto],
  })
  holdings: HoldingDto[];

  @ApiProperty({
    description: 'Portfolio summary',
    type: PortfolioSummaryDto,
  })
  summary: PortfolioSummaryDto;

  @ApiProperty({
    description: 'Total number of holdings',
    example: 5,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 1,
  })
  totalPages: number;
}

export class TransactionListResponseDto {
  @ApiProperty({
    description: 'List of transactions',
    type: [TransactionDto],
  })
  transactions: TransactionDto[];

  @ApiProperty({
    description: 'Total number of transactions',
    example: 50,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 3,
  })
  totalPages: number;
}

// Query DTOs
export class GetHoldingsQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by security type',
    example: 'TREASURY_BILL',
    enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
  })
  @IsOptional()
  @IsString()
  securityType?: string;

  @ApiPropertyOptional({
    description: 'Filter by maturity status',
    example: 'MATURED',
    enum: ['ACTIVE', 'MATURED', 'REDEEMED'],
  })
  @IsOptional()
  @IsString()
  maturityStatus?: string;

  @ApiPropertyOptional({
    description: 'Minimum amount in GHS',
    example: 1000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minAmount?: number;

  @ApiPropertyOptional({
    description: 'Maximum amount in GHS',
    example: 1000000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxAmount?: number;

  @ApiPropertyOptional({
    description: 'Sort by field',
    example: 'amount',
    enum: ['amount', 'purchaseDate', 'maturityDate', 'yieldToMaturity', 'marketValue'],
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'purchaseDate';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'desc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: string = 'desc';

  @ApiPropertyOptional({
    description: 'Page number (default: 1)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page (default: 10)',
    example: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

export class GetTransactionsQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by transaction type',
    example: 'PURCHASE',
    enum: ['PURCHASE', 'SALE', 'REDEMPTION', 'COUPON_PAYMENT', 'DEPOSIT', 'WITHDRAWAL'],
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    description: 'Filter by transaction status',
    example: 'COMPLETED',
    enum: ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'],
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description: 'Filter by start date',
    example: '2025-11-01T00:00:00.000Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({
    description: 'Filter by end date',
    example: '2025-11-30T23:59:59.999Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({
    description: 'Minimum amount in GHS',
    example: 1000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minAmount?: number;

  @ApiPropertyOptional({
    description: 'Maximum amount in GHS',
    example: 1000000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxAmount?: number;

  @ApiPropertyOptional({
    description: 'Sort by field',
    example: 'createdAt',
    enum: ['createdAt', 'processedAt', 'amount', 'type'],
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'desc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: string = 'desc';

  @ApiPropertyOptional({
    description: 'Page number (default: 1)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page (default: 20)',
    example: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class GetPerformanceQueryDto {
  @ApiPropertyOptional({
    description: 'Performance period',
    example: '1M',
    enum: ['1D', '1W', '1M', '3M', '6M', '1Y', 'ALL'],
  })
  @IsOptional()
  @IsString()
  period?: string = '1M';

  @ApiPropertyOptional({
    description: 'Include daily data points',
    example: true,
  })
  @IsOptional()
  includeDailyData?: boolean = true;
}
