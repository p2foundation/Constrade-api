import { IsString, IsNumber, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for PD omnibus submission to BoG
 * Implements Step 3 of BoG compliance flow
 */

class BidSubmissionItem {
  @IsString()
  bidId: string;

  @IsString()
  investorId: string; // Ghana Card or TIN

  @IsString()
  bidType: string; // COMPETITIVE, NON_COMPETITIVE

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsNumber()
  yield?: number;

  @IsString()
  csdAccountNumber: string;
}

export class CreatePdSubmissionDto {
  @IsString()
  auctionId: string;

  @IsString()
  pdCode: string; // Primary Dealer code

  @IsString()
  omnibusReference: string; // Unique reference for this submission

  @IsString()
  submissionType: string; // COMPETITIVE, NON_COMPETITIVE, MIXED

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BidSubmissionItem)
  bids: BidSubmissionItem[];

  @IsOptional()
  @IsString()
  signedBy?: string; // Certificate ID for non-repudiation
}
