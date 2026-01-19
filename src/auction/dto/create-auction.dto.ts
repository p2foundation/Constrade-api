import { IsString, IsNumber, IsDate, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAuctionDto {
  @IsOptional()
  @IsString()
  auctionCode?: string;

  @IsString()
  securityId: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  announcementDate?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  biddingOpenDate?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  biddingCloseDate?: Date;

  @IsOptional()
  @IsNumber()
  @Min(0)
  targetAmount?: number;

  @IsDate()
  @Type(() => Date)
  auctionDate: Date;

  @IsDate()
  @Type(() => Date)
  settlementDate: Date;

  @IsNumber()
  @Min(100)
  minBidAmount: number;

  @IsOptional()
  @IsNumber()
  @Max(5000000)
  maxBidAmount?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
