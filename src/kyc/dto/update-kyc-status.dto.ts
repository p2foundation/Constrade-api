import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional } from 'class-validator';

export enum KycStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
}

export class UpdateKycStatusDto {
  @ApiProperty({ description: 'New KYC verification status', example: 'VERIFIED', enum: KycStatus })
  @IsEnum(KycStatus)
  status: KycStatus;

  @ApiPropertyOptional({ description: 'Reason for rejection (required when status is REJECTED)', example: 'Ghana Card image is blurry and unreadable' })
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
