import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, IsNotEmpty, Min, Max, IsDate } from 'class-validator';

export class SecurityDto {
  @ApiProperty({
    description: 'Security ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Security name',
    example: '91-Day Treasury Bill',
  })
  name: string;

  @ApiProperty({
    description: 'Security code',
    example: 'TB091',
  })
  code: string;

  @ApiProperty({
    description: 'Security type',
    example: 'TREASURY_BILL',
    enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
  })
  type: string;

  @ApiProperty({
    description: 'Issue date',
    example: '2025-11-26T00:00:00.000Z',
    format: 'date-time',
  })
  issueDate: Date;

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

  @ApiProperty({
    description: 'Face value in GHS',
    example: 1000,
  })
  faceValue: number;

  @ApiProperty({
    description: 'Minimum denomination in GHS',
    example: 1000,
  })
  minDenomination: number;

  @ApiPropertyOptional({
    description: 'Sector',
    example: 'Government',
  })
  sector?: string;

  @ApiPropertyOptional({
    description: 'Prospectus URL',
    example: 'https://example.com/prospectus.pdf',
  })
  prospectusUrl?: string;

  @ApiProperty({
    description: 'Is security active',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Is security available for trading',
    example: true,
  })
  isTradable: boolean;

  @ApiProperty({
    description: 'Current market price in GHS',
    example: 9950.50,
  })
  currentPrice: number;

  @ApiProperty({
    description: 'Current yield percentage',
    example: 28.75,
  })
  currentYield: number;

  @ApiProperty({
    description: 'Day change in GHS',
    example: 25.50,
  })
  dayChange: number;

  @ApiProperty({
    description: 'Day change percentage',
    example: 0.26,
  })
  dayChangePercent: number;

  @ApiProperty({
    description: 'Volume traded in GHS',
    example: 2500000,
  })
  volume: number;

  @ApiProperty({
    description: 'Last trade time',
    example: '2025-11-26T15:30:00.000Z',
    format: 'date-time',
  })
  lastTradeTime: Date;

  @ApiProperty({
    description: 'Security creation date',
    example: '2025-11-26T10:30:00.000Z',
    format: 'date-time',
  })
  createdAt: Date;
}

export class SecurityListResponseDto {
  @ApiProperty({
    description: 'List of securities',
    type: [SecurityDto],
  })
  securities: SecurityDto[];

  @ApiProperty({
    description: 'Total number of securities',
    example: 15,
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
    example: 1,
  })
  totalPages: number;
}

export class MarketSummaryDto {
  @ApiProperty({
    description: 'Market status',
    example: 'OPEN',
    enum: ['OPEN', 'CLOSED', 'PRE_MARKET', 'AFTER_HOURS'],
  })
  marketStatus: string;

  @ApiProperty({
    description: 'Market session',
    example: 'REGULAR',
    enum: ['PRE_MARKET', 'REGULAR', 'AFTER_HOURS'],
  })
  session: string;

  @ApiProperty({
    description: 'Market open time',
    example: '2025-11-26T09:00:00.000Z',
    format: 'date-time',
  })
  marketOpen: Date;

  @ApiProperty({
    description: 'Market close time',
    example: '2025-11-26T15:00:00.000Z',
    format: 'date-time',
  })
  marketClose: Date;

  @ApiProperty({
    description: 'Total market volume in GHS',
    example: 50000000,
  })
  totalVolume: number;

  @ApiProperty({
    description: 'Number of active securities',
    example: 12,
  })
  activeSecurities: number;

  @ApiProperty({
    description: 'Average yield across all securities',
    example: 28.5,
  })
  averageYield: number;

  @ApiProperty({
    description: 'Top performing securities',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
        name: { type: 'string', example: '182-Day Treasury Bill' },
        changePercent: { type: 'number', example: 1.25 },
      },
    },
  })
  topPerformers: Array<{
    id: string;
    name: string;
    changePercent: number;
  }>;

  @ApiProperty({
    description: 'Last update time',
    example: '2025-11-26T15:30:00.000Z',
    format: 'date-time',
  })
  lastUpdate: Date;
}

// Query DTOs
export class GetSecuritiesQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by security type',
    example: 'TREASURY_BILL',
    enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true,
  })
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by tradable status',
    example: true,
  })
  @IsOptional()
  isTradable?: boolean;

  @ApiPropertyOptional({
    description: 'Minimum maturity period in days',
    example: 30,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  minMaturityDays?: number;

  @ApiPropertyOptional({
    description: 'Maximum maturity period in days',
    example: 3650,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxMaturityDays?: number;

  @ApiPropertyOptional({
    description: 'Sort by field',
    example: 'name',
    enum: ['name', 'code', 'type', 'maturityDate', 'currentYield', 'volume'],
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'name';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'asc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: string = 'asc';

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
