import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, IsNotEmpty, MinLength, IsOptional, IsEnum } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'SecurePassword123!',
    minLength: 8,
    format: 'password',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}

export class RegisterDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'SecurePassword123!',
    minLength: 8,
    format: 'password',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @ApiProperty({
    description: 'Account type',
    example: 'INDIVIDUAL',
    enum: ['INDIVIDUAL', 'INSTITUTION', 'CORPORATE', 'CUSTODIAN'],
  })
  @IsEnum(['INDIVIDUAL', 'INSTITUTION', 'CORPORATE', 'CUSTODIAN'])
  @IsNotEmpty()
  accountType: string;

  @ApiPropertyOptional({
    description: 'User title (for individuals)',
    example: 'Mr',
    enum: ['Dr', 'Prof', 'Mr', 'Mrs', 'Ms', 'Other'],
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    description: 'First name',
    example: 'Kwame',
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Last name',
    example: 'Asante',
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({
    description: 'Organization name (for institutions/corporates)',
    example: 'Ghana Investment Company',
  })
  @IsOptional()
  @IsString()
  organizationName?: string;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '+233241234567',
  })
  @IsOptional()
  @IsString()
  phone?: string;
}

export class ForgotPasswordDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({
    description: 'Password reset token',
    example: 'abc123def456',
  })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    description: 'New password',
    example: 'NewSecurePassword123!',
    minLength: 8,
    format: 'password',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  newPassword: string;
}

export class ChangePasswordDto {
  @ApiProperty({
    description: 'Current password',
    example: 'OldPassword123!',
    format: 'password',
  })
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({
    description: 'New password',
    example: 'NewSecurePassword123!',
    minLength: 8,
    format: 'password',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  newPassword: string;
}

export class VerifyEmailDto {
  @ApiProperty({
    description: 'Email verification token',
    example: 'abc123def456',
  })
  @IsString()
  @IsNotEmpty()
  token: string;
}

// Response DTOs
export class RegisterResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Account created successfully! Your account is pending authorization and will be reviewed by an administrator.',
  })
  message: string;

  @ApiPropertyOptional({
    description: 'JWT access token (only for active accounts)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken?: string;

  @ApiPropertyOptional({
    description: 'JWT refresh token (only for active accounts)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken?: string;
}

export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'User information',
    type: 'object',
    additionalProperties: false,
  })
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    accountType: string;
    isEmailVerified: boolean;
    isKycVerified: boolean;
    status: string;
  };

  @ApiProperty({
    description: 'Token expiration time',
    example: '2025-11-26T17:00:00.000Z',
    format: 'date-time',
  })
  expiresAt: Date;
}

export class RefreshTokenDto {
  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class UserDto {
  @ApiProperty({
    description: 'User ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User email',
    example: 'user@example.com',
    format: 'email',
  })
  email: string;

  @ApiPropertyOptional({
    description: 'First name',
    example: 'Kwame',
  })
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Last name',
    example: 'Asante',
  })
  lastName?: string;

  @ApiProperty({
    description: 'Account type',
    example: 'INDIVIDUAL',
    enum: ['INDIVIDUAL', 'INSTITUTION', 'CORPORATE', 'CUSTODIAN'],
  })
  accountType: string;

  @ApiProperty({
    description: 'Email verification status',
    example: true,
  })
  isEmailVerified: boolean;

  @ApiProperty({
    description: 'Phone verification status',
    example: false,
  })
  isPhoneVerified: boolean;

  @ApiProperty({
    description: 'KYC verification status',
    example: false,
  })
  isKycVerified: boolean;

  @ApiProperty({
    description: 'Account status',
    example: 'ACTIVE',
    enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED'],
  })
  status: string;

  @ApiProperty({
    description: 'Account creation date',
    example: '2025-11-26T17:00:00.000Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-11-26T17:00:00.000Z',
    format: 'date-time',
  })
  updatedAt: Date;
}
