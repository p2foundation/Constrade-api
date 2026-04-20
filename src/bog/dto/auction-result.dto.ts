import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsArray, IsDate, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for BoG auction result webhook/callback
 * Implements Step 4 of BoG compliance flow
 */

class PdAllocationItem {
  @ApiProperty({ description: 'Primary Dealer code', example: 'PD-GCB-001' })
  @IsString()
  pdCode: string;

  @ApiProperty({ description: 'Omnibus submission reference', example: 'OMN-2025-001234' })
  @IsString()
  omnibusReference: string;

  @ApiProperty({ description: 'Allocated amount in GHS', example: 25000000 })
  @IsNumber()
  allocatedAmount: number;

  @ApiProperty({ description: 'Clearing yield percentage', example: 28.75 })
  @IsNumber()
  clearingYield: number;

  @ApiPropertyOptional({ description: 'Additional allocation details', example: 'Full allocation at clearing yield' })
  @IsOptional()
  @IsString()
  allocationDetails?: string;
}

class BidResultItem {
  @ApiProperty({ description: 'Investor identifier (Ghana Card or TIN)', example: 'GHA-123456789-0' })
  @IsString()
  investorId: string;

  @ApiProperty({ description: 'Original bid ID', example: 'BID-2025-001234' })
  @IsString()
  bidId: string;

  @ApiProperty({ description: 'Originally requested amount in GHS', example: 50000 })
  @IsNumber()
  requestedAmount: number;

  @ApiProperty({ description: 'Actually allocated amount in GHS', example: 50000 })
  @IsNumber()
  allocatedAmount: number;

  @ApiProperty({ description: 'Allocated yield percentage', example: 28.75 })
  @IsNumber()
  allocatedYield: number;

  @ApiProperty({ description: 'Bid result status', example: 'ALLOCATED', enum: ['ALLOCATED', 'REJECTED', 'PARTIAL'] })
  @IsString()
  status: string; // ALLOCATED, REJECTED, PARTIAL
}

export class AuctionResultDto {
  @ApiProperty({ description: 'Auction ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  auctionId: string;

  @ApiProperty({ description: 'Time results were published', example: '2025-11-26T15:00:00.000Z', format: 'date-time' })
  @IsDate()
  @Type(() => Date)
  resultTime: Date;

  @ApiProperty({ description: 'Total amount offered in GHS', example: 500000000 })
  @IsNumber()
  totalOffered: number;

  @ApiProperty({ description: 'Total amount allocated in GHS', example: 450000000 })
  @IsNumber()
  totalAllocated: number;

  @ApiProperty({ description: 'Cutoff yield percentage', example: 29.00 })
  @IsNumber()
  cutoffYield: number;

  @ApiProperty({ description: 'Weighted average yield percentage', example: 28.75 })
  @IsNumber()
  weightedAvgYield: number;

  @ApiProperty({ description: 'Primary Dealer allocations', type: [PdAllocationItem] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PdAllocationItem)
  pdAllocations: PdAllocationItem[];

  @ApiPropertyOptional({ description: 'Individual bid results', type: [BidResultItem] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BidResultItem)
  bidResults?: BidResultItem[];

  @ApiProperty({ description: 'BoG request tracking ID', example: 'BOG-REQ-2025-001234' })
  @IsString()
  bogRequestId: string;
}
