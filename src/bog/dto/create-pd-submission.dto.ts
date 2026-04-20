import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for PD omnibus submission to BoG
 * Implements Step 3 of BoG compliance flow
 */

class BidSubmissionItem {
  @ApiProperty({ description: 'Original bid ID', example: 'BID-2025-001234' })
  @IsString()
  bidId: string;

  @ApiProperty({ description: 'Investor identifier (Ghana Card or TIN)', example: 'GHA-123456789-0' })
  @IsString()
  investorId: string; // Ghana Card or TIN

  @ApiProperty({ description: 'Bid type', example: 'COMPETITIVE', enum: ['COMPETITIVE', 'NON_COMPETITIVE'] })
  @IsString()
  bidType: string; // COMPETITIVE, NON_COMPETITIVE

  @ApiProperty({ description: 'Bid amount in GHS', example: 50000 })
  @IsNumber()
  amount: number;

  @ApiPropertyOptional({ description: 'Yield percentage (for competitive bids)', example: 28.50 })
  @IsOptional()
  @IsNumber()
  yield?: number;

  @ApiProperty({ description: 'CSD account number', example: 'CSD-2025-001234' })
  @IsString()
  csdAccountNumber: string;
}

export class CreatePdSubmissionDto {
  @ApiProperty({ description: 'Auction ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  auctionId: string;

  @ApiProperty({ description: 'Primary Dealer code', example: 'PD-GCB-001' })
  @IsString()
  pdCode: string; // Primary Dealer code

  @ApiProperty({ description: 'Unique omnibus submission reference', example: 'OMN-2025-001234' })
  @IsString()
  omnibusReference: string; // Unique reference for this submission

  @ApiProperty({ description: 'Submission type', example: 'MIXED', enum: ['COMPETITIVE', 'NON_COMPETITIVE', 'MIXED'] })
  @IsString()
  submissionType: string; // COMPETITIVE, NON_COMPETITIVE, MIXED

  @ApiProperty({ description: 'List of bids in this omnibus submission', type: [BidSubmissionItem] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BidSubmissionItem)
  bids: BidSubmissionItem[];

  @ApiPropertyOptional({ description: 'Digital certificate ID for non-repudiation', example: 'CERT-PD-GCB-2025' })
  @IsOptional()
  @IsString()
  signedBy?: string; // Certificate ID for non-repudiation
}
