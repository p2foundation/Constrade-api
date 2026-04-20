import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsDate, IsNumber, IsOptional, Min, Max, IsUrl, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { SecurityType } from '@prisma/client';

export class CreateSecurityDto {
  @ApiProperty({ description: 'Security name', example: '91-Day Treasury Bill - Nov 2025' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Security code/ticker', example: 'TB091-2025-11' })
  @IsString()
  code: string;

  @ApiPropertyOptional({
    description: 'Sector',
    example: 'Government',
  })
  @IsOptional()
  @IsString()
  sector?: string;

  @ApiPropertyOptional({
    description: 'Prospectus URL',
    example: 'https://example.com/prospectus.pdf',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  prospectusUrl?: string;

  @ApiProperty({ description: 'Security type', example: 'TREASURY_BILL', enum: ['TREASURY_BILL', 'TREASURY_NOTE', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'] })
  @IsEnum(SecurityType)
  type: SecurityType;

  @ApiProperty({ description: 'Issue date', example: '2025-11-28T00:00:00.000Z', format: 'date-time' })
  @IsDate()
  @Type(() => Date)
  issueDate: Date;

  @ApiProperty({ description: 'Maturity date', example: '2026-02-26T00:00:00.000Z', format: 'date-time' })
  @IsDate()
  @Type(() => Date)
  maturityDate: Date;

  @ApiPropertyOptional({ description: 'Coupon rate percentage (for bonds only)', example: 19.75, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  couponRate?: number; // Only for bonds

  @ApiProperty({ description: 'Face value per unit in GHS', example: 1, minimum: 1 })
  @IsNumber()
  @Min(1)
  faceValue: number;

  @ApiProperty({ description: 'Minimum denomination in GHS', example: 100, minimum: 100 })
  @IsNumber()
  @Min(100)
  minDenomination: number;

  @ApiPropertyOptional({ description: 'Security description', example: 'Government of Ghana 91-Day Treasury Bill issued November 2025' })
  @IsOptional()
  @IsString()
  description?: string;
}
