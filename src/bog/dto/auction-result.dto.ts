import { IsString, IsNumber, IsArray, IsDate, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for BoG auction result webhook/callback
 * Implements Step 4 of BoG compliance flow
 */

class PdAllocationItem {
  @IsString()
  pdCode: string;

  @IsString()
  omnibusReference: string;

  @IsNumber()
  allocatedAmount: number;

  @IsNumber()
  clearingYield: number;

  @IsOptional()
  @IsString()
  allocationDetails?: string;
}

class BidResultItem {
  @IsString()
  investorId: string;

  @IsString()
  bidId: string;

  @IsNumber()
  requestedAmount: number;

  @IsNumber()
  allocatedAmount: number;

  @IsNumber()
  allocatedYield: number;

  @IsString()
  status: string; // ALLOCATED, REJECTED, PARTIAL
}

export class AuctionResultDto {
  @IsString()
  auctionId: string;

  @IsDate()
  @Type(() => Date)
  resultTime: Date;

  @IsNumber()
  totalOffered: number;

  @IsNumber()
  totalAllocated: number;

  @IsNumber()
  cutoffYield: number;

  @IsNumber()
  weightedAvgYield: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PdAllocationItem)
  pdAllocations: PdAllocationItem[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BidResultItem)
  bidResults?: BidResultItem[];

  @IsString()
  bogRequestId: string;
}
