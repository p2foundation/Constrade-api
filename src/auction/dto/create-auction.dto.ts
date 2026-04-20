import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsDate, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAuctionDto {
  @ApiPropertyOptional({ description: 'Unique auction code', example: 'AUC-2025-TB091-001' })
  @IsOptional()
  @IsString()
  auctionCode?: string;

  @ApiProperty({ description: 'Security ID being auctioned', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  securityId: string;

  @ApiPropertyOptional({ description: 'Auction announcement date', example: '2025-11-20T09:00:00.000Z', format: 'date-time' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  announcementDate?: Date;

  @ApiPropertyOptional({ description: 'Bidding open date and time', example: '2025-11-25T09:00:00.000Z', format: 'date-time' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  biddingOpenDate?: Date;

  @ApiPropertyOptional({ description: 'Bidding close date and time', example: '2025-11-26T14:00:00.000Z', format: 'date-time' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  biddingCloseDate?: Date;

  @ApiPropertyOptional({ description: 'Target amount to raise in GHS', example: 500000000, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  targetAmount?: number;

  @ApiProperty({ description: 'Auction date', example: '2025-11-26T00:00:00.000Z', format: 'date-time' })
  @IsDate()
  @Type(() => Date)
  auctionDate: Date;

  @ApiProperty({ description: 'Settlement date (T+1 or T+2)', example: '2025-11-28T00:00:00.000Z', format: 'date-time' })
  @IsDate()
  @Type(() => Date)
  settlementDate: Date;

  @ApiProperty({ description: 'Minimum bid amount in GHS', example: 100, minimum: 100 })
  @IsNumber()
  @Min(100)
  minBidAmount: number;

  @ApiPropertyOptional({ description: 'Maximum bid amount in GHS', example: 5000000, maximum: 5000000 })
  @IsOptional()
  @IsNumber()
  @Max(5000000)
  maxBidAmount?: number;

  @ApiPropertyOptional({ description: 'Additional notes about the auction', example: '91-Day Treasury Bill auction for Q4 2025' })
  @IsOptional()
  @IsString()
  notes?: string;
}
