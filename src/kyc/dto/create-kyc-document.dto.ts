import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateKycDocumentDto {
  @ApiProperty({ description: 'Type of KYC document', example: 'GHANA_CARD', enum: ['GHANA_CARD', 'PASSPORT', 'TIN_CERTIFICATE', 'UTILITY_BILL', 'BANK_STATEMENT', 'SELFIE'] })
  @IsString()
  documentType: string;

  @ApiProperty({ description: 'URL of the uploaded document', example: 'https://storage.example.com/kyc/docs/ghana-card-front-abc123.jpg' })
  @IsString()
  documentUrl: string;
}
