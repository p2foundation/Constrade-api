import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsDateString, Length, Matches } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ description: 'First name', example: 'Kwame' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ description: 'Last name', example: 'Asante' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ description: 'Phone number with country code', example: '+233241234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Date of birth in ISO format', example: '1990-05-15', format: 'date' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ description: 'Residential address', example: '12 Independence Avenue' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'City of residence', example: 'Accra' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'Country of residence', example: 'Ghana' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Postal code', example: 'GA-123-4567' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional({ description: 'Organization name (for institutional accounts)', example: 'Ghana Investment Holdings Ltd' })
  @IsOptional()
  @IsString()
  organizationName?: string;

  @ApiPropertyOptional({ description: 'Business registration number', example: 'CS-123456789' })
  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @ApiPropertyOptional({ description: 'Job title', example: 'Treasury Manager' })
  @IsOptional()
  @IsString()
  jobTitle?: string;

  @ApiPropertyOptional({ description: 'Department', example: 'Finance & Treasury' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ description: 'Ghana Card number (format: GHA-XXXXXXXXX-X)', example: 'GHA-123456789-0' })
  @IsOptional()
  @IsString()
  @Matches(/^GHA-\d{9}-\d$/, { message: 'Invalid Ghana Card format. Expected: GHA-XXXXXXXXX-X' })
  ghanaCardNumber?: string;

  @ApiPropertyOptional({ description: 'Tax Identification Number', example: 'TIN-001234567' })
  @IsOptional()
  @IsString()
  tinNumber?: string;

  @ApiPropertyOptional({ description: 'Bank Verification Number (exactly 11 digits)', example: '12345678901' })
  @IsOptional()
  @IsString()
  @Length(11, 11, { message: 'BVN must be exactly 11 digits' })
  @Matches(/^\d{11}$/, { message: 'BVN must contain only digits' })
  bvnNumber?: string;
}
