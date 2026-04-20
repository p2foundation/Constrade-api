import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, IsNotEmpty, Min, Max } from 'class-validator';

export class CreateBidDto {
  @ApiProperty({
    description: 'Auction ID to bid on',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  auctionId: string;

  @ApiProperty({
    description: 'Bid type',
    example: 'COMPETITIVE',
    enum: ['COMPETITIVE', 'NON_COMPETITIVE'],
  })
  @IsEnum(['COMPETITIVE', 'NON_COMPETITIVE'])
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Bid amount in Ghana Cedis (GHS)',
    example: 5000,
    minimum: 1000,
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(1000)
  amount: number;

  @ApiPropertyOptional({
    description: 'Desired yield percentage (for competitive bids only)',
    example: 28.5,
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  yield?: number;
}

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
    description: 'Prospectus URL',
    example: 'https://example.com/prospectus.pdf',
  })
  prospectusUrl?: string;

  @ApiProperty({
    description: 'Is security active',
    example: true,
  })
  isActive: boolean;
}

export class AuctionDto {
  @ApiProperty({
    description: 'Auction ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiPropertyOptional({
    description: 'Auction code (internal reference)',
    example: 'TBILL-20260105-AB12',
  })
  auctionCode?: string;

  @ApiProperty({
    description: 'Security information',
    type: SecurityDto,
  })
  security: SecurityDto;

  @ApiProperty({
    description: 'Auction date',
    example: '2025-11-26T00:00:00.000Z',
    format: 'date-time',
  })
  auctionDate: Date;

  @ApiPropertyOptional({
    description: 'Announcement date',
    example: '2025-11-20T00:00:00.000Z',
    format: 'date-time',
  })
  announcementDate?: Date;

  @ApiPropertyOptional({
    description: 'Bidding open date',
    example: '2025-11-25T09:00:00.000Z',
    format: 'date-time',
  })
  biddingOpenDate?: Date;

  @ApiPropertyOptional({
    description: 'Bidding close date',
    example: '2025-11-26T14:00:00.000Z',
    format: 'date-time',
  })
  biddingCloseDate?: Date;

  @ApiProperty({
    description: 'Settlement date',
    example: '2025-11-28T00:00:00.000Z',
    format: 'date-time',
  })
  settlementDate: Date;

  @ApiProperty({
    description: 'Auction status',
    example: 'OPEN',
    enum: ['UPCOMING', 'OPEN', 'CLOSED', 'SETTLED'],
  })
  status: string;

  @ApiProperty({
    description: 'Total number of bids',
    example: 150,
  })
  totalBids: number;

  @ApiProperty({
    description: 'Total bid amount in GHS',
    example: 2500000,
  })
  totalAmount: number;

  @ApiPropertyOptional({
    description: 'Target amount in GHS',
    example: 10000000,
  })
  targetAmount?: number;

  @ApiProperty({
    description: 'Minimum bid amount in GHS',
    example: 1000,
  })
  minBidAmount: number;

  @ApiPropertyOptional({
    description: 'Maximum bid amount in GHS',
    example: 10000000,
  })
  maxBidAmount?: number;

  @ApiPropertyOptional({
    description: 'Cutoff yield percentage',
    example: 28.75,
  })
  cutoffYield?: number;

}

export class BidDto {
  @ApiProperty({
    description: 'Bid ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User ID who placed the bid',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  userId: string;

  @ApiProperty({
    description: 'Auction ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  auctionId: string;

  @ApiProperty({
    description: 'Bid type',
    example: 'COMPETITIVE',
    enum: ['COMPETITIVE', 'NON_COMPETITIVE'],
  })
  type: string;

  @ApiProperty({
    description: 'Bid amount in GHS',
    example: 5000,
  })
  amount: number;

  @ApiPropertyOptional({
    description: 'Bid yield percentage',
    example: 28.5,
  })
  yield?: number;

  @ApiProperty({
    description: 'Bid status',
    example: 'ALLOCATED',
    enum: ['PENDING', 'ALLOCATED', 'REJECTED'],
  })
  status: string;

  @ApiPropertyOptional({
    description: 'Allocated amount in GHS',
    example: 5000,
  })
  allocatedAmount?: number;

  @ApiPropertyOptional({
    description: 'Allocated yield percentage',
    example: 28.75,
  })
  allocatedYield?: number;

  @ApiProperty({
    description: 'Is winning bid',
    example: true,
  })
  isWinning: boolean;

  @ApiProperty({
    description: 'Bid creation date',
    example: '2025-11-26T10:30:00.000Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-11-26T15:45:00.000Z',
    format: 'date-time',
  })
  updatedAt: Date;
}

export class AuctionListResponseDto {
  @ApiProperty({
    description: 'List of auctions',
    type: [AuctionDto],
  })
  auctions: AuctionDto[];

  @ApiProperty({
    description: 'Total number of auctions',
    example: 25,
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
    example: 3,
  })
  totalPages: number;
}

export class BidListResponseDto {
  @ApiProperty({
    description: 'List of bids',
    type: [BidDto],
  })
  bids: BidDto[];

  @ApiProperty({
    description: 'Total number of bids',
    example: 150,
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
    example: 8,
  })
  totalPages: number;
}

export class CreateBidResponseDto {
  @ApiProperty({
    description: 'Bid creation success message',
    example: 'Bid submitted successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Created bid information',
    type: BidDto,
  })
  bid: BidDto;

  @ApiProperty({
    description: 'Bid reference number',
    example: 'BID-2025-0001234',
  })
  reference: string;
}

// Query DTOs
export class GetAuctionsQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by security type',
    example: 'TREASURY_BILL',
    enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
  })
  @IsOptional()
  @IsString()
  securityType?: string;

  @ApiPropertyOptional({
    description: 'Filter by auction status',
    example: 'OPEN',
    enum: ['UPCOMING', 'OPEN', 'CLOSED', 'SETTLED'],
  })
  @IsOptional()
  @IsString()
  status?: string;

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

export class GetBidsQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by auction ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsString()
  auctionId?: string;

  @ApiPropertyOptional({
    description: 'Filter by bid status',
    example: 'ALLOCATED',
    enum: ['PENDING', 'ALLOCATED', 'REJECTED'],
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description: 'Filter by bid type',
    example: 'COMPETITIVE',
    enum: ['COMPETITIVE', 'NON_COMPETITIVE'],
  })
  @IsOptional()
  @IsString()
  type?: string;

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
