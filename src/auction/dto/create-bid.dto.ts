import { IsString, IsNumber, IsEnum, IsOptional, Min, Max } from 'class-validator';
import { BidType } from '@prisma/client';

export class CreateBidDto {
  @IsString()
  auctionId: string;

  @IsEnum(BidType)
  type: BidType;

  @IsNumber()
  @Min(100)
  @Max(5000000)
  amount: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  yield?: number; // Only for competitive bids
}
