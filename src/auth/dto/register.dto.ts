import { IsEmail, IsNotEmpty, IsString, MinLength, Matches, IsOptional, IsEnum } from 'class-validator';
import { AccountType } from '@prisma/client';

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8)
  @Matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  })
  password: string;

  // Personal Information (for individuals)
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  // Organization Information (for institutions/corporates)
  @IsString()
  @IsOptional()
  organizationName?: string;

  @IsString()
  @IsOptional()
  registrationNumber?: string;

  @IsString()
  @IsOptional()
  jobTitle?: string;

  @IsString()
  @IsOptional()
  department?: string;

  // Contact Information
  @IsString()
  @IsOptional()
  phone?: string;

  // Date of Birth (ISO string)
  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  // Verification Information
  @IsString()
  @IsOptional()
  ghanaCardNumber?: string;

  @IsString()
  @IsOptional()
  tinNumber?: string;

  @IsString()
  @IsOptional()
  bvnNumber?: string;

  @IsEnum(AccountType)
  @IsNotEmpty()
  accountType: AccountType;
}
