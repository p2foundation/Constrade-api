import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength, Matches, IsOptional, IsEnum } from 'class-validator';
import { AccountType } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({
    description: 'User email address',
    example: 'kwame.asante@example.com',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Password (min 8 chars, must include uppercase, lowercase, number, and special character)',
    example: 'SecurePassword123!',
    minLength: 8,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @Matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  })
  password: string;

  // Personal Information (for individuals)
  @ApiPropertyOptional({
    description: 'First name (for individual accounts)',
    example: 'Kwame',
  })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Last name (for individual accounts)',
    example: 'Asante',
  })
  @IsString()
  @IsOptional()
  lastName?: string;

  // Organization Information (for institutions/corporates)
  @ApiPropertyOptional({
    description: 'Organization name (for institutional/corporate accounts)',
    example: 'Ghana Investment Holdings Ltd',
  })
  @IsString()
  @IsOptional()
  organizationName?: string;

  @ApiPropertyOptional({
    description: 'Business registration number',
    example: 'CS-123456789',
  })
  @IsString()
  @IsOptional()
  registrationNumber?: string;

  @ApiPropertyOptional({
    description: 'Job title within the organization',
    example: 'Treasury Manager',
  })
  @IsString()
  @IsOptional()
  jobTitle?: string;

  @ApiPropertyOptional({
    description: 'Department within the organization',
    example: 'Finance & Treasury',
  })
  @IsString()
  @IsOptional()
  department?: string;

  // Contact Information
  @ApiPropertyOptional({
    description: 'Phone number with country code',
    example: '+233241234567',
  })
  @IsString()
  @IsOptional()
  phone?: string;

  // Date of Birth (ISO string)
  @ApiPropertyOptional({
    description: 'Date of birth in ISO format',
    example: '1990-05-15',
    format: 'date',
  })
  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  // Verification Information
  @ApiPropertyOptional({
    description: 'Ghana Card number',
    example: 'GHA-123456789-0',
  })
  @IsString()
  @IsOptional()
  ghanaCardNumber?: string;

  @ApiPropertyOptional({
    description: 'Tax Identification Number',
    example: 'TIN-001234567',
  })
  @IsString()
  @IsOptional()
  tinNumber?: string;

  @ApiPropertyOptional({
    description: 'Bank Verification Number (11 digits)',
    example: '12345678901',
  })
  @IsString()
  @IsOptional()
  bvnNumber?: string;

  @ApiProperty({
    description: 'Account type',
    example: 'INDIVIDUAL',
    enum: ['INDIVIDUAL', 'INSTITUTION', 'CORPORATE', 'CUSTODIAN'],
  })
  @IsEnum(AccountType)
  @IsNotEmpty()
  accountType: AccountType;
}
