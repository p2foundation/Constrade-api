import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, IsEnum, IsDateString } from 'class-validator';
import { UserRole, UserStatus, AccountType } from '@prisma/client';

export class UpdateUserDto {
  @ApiPropertyOptional({ description: 'First name', example: 'Kwame' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ description: 'Last name', example: 'Asante' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ description: 'Email address', example: 'kwame.asante@example.com', format: 'email' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Phone number', example: '+233241234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Date of birth', example: '1990-05-15', format: 'date' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ description: 'Residential address', example: '12 Independence Avenue' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'City', example: 'Accra' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'Country', example: 'Ghana' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Postal code', example: 'GA-123-4567' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional({ description: 'Organization name', example: 'Ghana Investment Holdings Ltd' })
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

  @ApiPropertyOptional({ description: 'Ghana Card number', example: 'GHA-123456789-0' })
  @IsOptional()
  @IsString()
  ghanaCardNumber?: string;

  @ApiPropertyOptional({ description: 'Tax Identification Number', example: 'TIN-001234567' })
  @IsOptional()
  @IsString()
  tinNumber?: string;

  @ApiPropertyOptional({ description: 'Bank Verification Number', example: '12345678901' })
  @IsOptional()
  @IsString()
  bvnNumber?: string;

  @ApiPropertyOptional({ description: 'User role', example: 'USER', enum: ['USER', 'ADMIN', 'SUPER_ADMIN', 'PRIMARY_DEALER'] })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiPropertyOptional({ description: 'Account type', example: 'INDIVIDUAL', enum: ['INDIVIDUAL', 'INSTITUTION', 'CORPORATE', 'CUSTODIAN'] })
  @IsOptional()
  @IsEnum(AccountType)
  accountType?: AccountType;

  @ApiPropertyOptional({ description: 'Account status', example: 'ACTIVE', enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED'] })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({ description: 'Admin notes about this user', example: 'KYC documents verified manually' })
  @IsOptional()
  @IsString()
  notes?: string;
}
