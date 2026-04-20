import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsEnum, IsOptional, Min, Max } from 'class-validator';
import { BidType } from '@prisma/client';

export class CreateBidDto {
  @ApiProperty({ description: 'Auction ID to place bid on', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  auctionId: string;

  @ApiProperty({ description: 'Bid type', example: 'COMPETITIVE', enum: ['COMPETITIVE', 'NON_COMPETITIVE'] })
  @IsEnum(BidType)
  type: BidType;

  @ApiProperty({ description: 'Bid amount in GHS', example: 50000, minimum: 100 })
  @IsNumber()
  @Min(100)
  amount: number;

  @ApiPropertyOptional({ description: 'Yield percentage (required for COMPETITIVE bids)', example: 28.50, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  yield?: number; // Only for competitive bids
}
