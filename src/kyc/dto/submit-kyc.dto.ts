import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsEmail, IsDateString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class DocumentUploadDto {
  @ApiProperty({ description: 'Document type', example: 'GHANA_CARD', enum: ['GHANA_CARD', 'PASSPORT', 'TIN_CERTIFICATE', 'UTILITY_BILL', 'BANK_STATEMENT', 'SELFIE'] })
  @IsString()
  documentType: string;

  @ApiProperty({ description: 'URL of the uploaded document file', example: 'https://storage.example.com/kyc/docs/ghana-card-front-abc123.jpg' })
  @IsString()
  fileUrl: string;
}

export class SubmitKycDto {
  // Personal Information
  @ApiPropertyOptional({ description: 'Title', example: 'Mr', enum: ['Dr', 'Prof', 'Mr', 'Mrs', 'Ms', 'Other'] })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: 'First name', example: 'Kwame' })
  @IsString()
  firstName: string;

  @ApiProperty({ description: 'Last name', example: 'Asante' })
  @IsString()
  lastName: string;

  @ApiPropertyOptional({ description: 'Marital status', example: 'SINGLE', enum: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'] })
  @IsOptional()
  @IsString()
  maritalStatus?: string;

  @ApiPropertyOptional({ description: 'Date of birth', example: '1990-05-15', format: 'date' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ description: 'Place of birth', example: 'Kumasi' })
  @IsOptional()
  @IsString()
  placeOfBirth?: string;

  @ApiPropertyOptional({ description: 'Nationality', example: 'Ghanaian' })
  @IsOptional()
  @IsString()
  nationality?: string;

  @ApiPropertyOptional({ description: 'Residential status', example: 'RESIDENT', enum: ['RESIDENT', 'NON_RESIDENT', 'DUAL_CITIZEN'] })
  @IsOptional()
  @IsString()
  residentialStatus?: string;

  @ApiPropertyOptional({ description: "Mother's maiden name", example: 'Osei' })
  @IsOptional()
  @IsString()
  mothersMaidenName?: string;

  // Contact Information
  @ApiPropertyOptional({ description: 'Phone number with country code', example: '+233241234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Email address', example: 'kwame.asante@example.com', format: 'email' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Residential address', example: '12 Independence Avenue' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'City', example: 'Accra' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'Region', example: 'Greater Accra' })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({ description: 'Postal code', example: 'GA-123-4567' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  // Identification
  @ApiPropertyOptional({ description: 'Ghana Card number', example: 'GHA-123456789-0' })
  @IsOptional()
  @IsString()
  ghanaCardNumber?: string;

  @ApiPropertyOptional({ description: 'Passport number', example: 'G1234567' })
  @IsOptional()
  @IsString()
  passportNumber?: string;

  @ApiPropertyOptional({ description: 'ID document expiry date', example: '2030-12-31', format: 'date' })
  @IsOptional()
  @IsDateString()
  idExpiryDate?: string;

  // Tax Information
  @ApiPropertyOptional({ description: 'Tax Identification Number', example: 'TIN-001234567' })
  @IsOptional()
  @IsString()
  tinNumber?: string;

  // Employment Information
  @ApiPropertyOptional({ description: 'Occupation', example: 'Accountant' })
  @IsOptional()
  @IsString()
  occupation?: string;

  @ApiPropertyOptional({ description: 'Employment sector', example: 'Financial Services' })
  @IsOptional()
  @IsString()
  employmentSector?: string;

  @ApiPropertyOptional({ description: 'Employer name', example: 'Ghana Commercial Bank' })
  @IsOptional()
  @IsString()
  employerName?: string;

  @ApiPropertyOptional({ description: 'Employer address', example: '5 Cantonments Road, Accra' })
  @IsOptional()
  @IsString()
  employerAddress?: string;

  @ApiPropertyOptional({ description: 'Job title', example: 'Senior Accountant' })
  @IsOptional()
  @IsString()
  jobTitle?: string;

  @ApiPropertyOptional({ description: 'Employment status', example: 'EMPLOYED', enum: ['EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'RETIRED', 'STUDENT'] })
  @IsOptional()
  @IsString()
  employmentStatus?: string;

  // Financial Information
  @ApiPropertyOptional({ description: 'Annual income range in GHS', example: '50000-100000' })
  @IsOptional()
  @IsString()
  annualIncome?: string;

  @ApiPropertyOptional({ description: 'Source of funds', example: 'SALARY', enum: ['SALARY', 'BUSINESS', 'INVESTMENT', 'INHERITANCE', 'OTHER'] })
  @IsOptional()
  @IsString()
  sourceOfFunds?: string;

  @ApiPropertyOptional({ description: 'Investment objective', example: 'CAPITAL_PRESERVATION', enum: ['CAPITAL_PRESERVATION', 'INCOME', 'GROWTH', 'SPECULATION'] })
  @IsOptional()
  @IsString()
  investmentObjective?: string;

  @ApiPropertyOptional({ description: 'Risk tolerance level', example: 'MODERATE', enum: ['LOW', 'MODERATE', 'HIGH', 'AGGRESSIVE'] })
  @IsOptional()
  @IsString()
  riskTolerance?: string;

  // Bank Information
  @ApiPropertyOptional({ description: 'Bank name', example: 'Ghana Commercial Bank' })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional({ description: 'Bank account holder name', example: 'Kwame Asante' })
  @IsOptional()
  @IsString()
  accountName?: string;

  @ApiPropertyOptional({ description: 'Bank account number', example: '1234567890' })
  @IsOptional()
  @IsString()
  accountNumber?: string;

  @ApiPropertyOptional({ description: 'Bank branch', example: 'Accra Main Branch' })
  @IsOptional()
  @IsString()
  bankBranch?: string;

  @ApiPropertyOptional({ description: 'Bank account type', example: 'SAVINGS', enum: ['SAVINGS', 'CURRENT', 'FIXED_DEPOSIT'] })
  @IsOptional()
  @IsString()
  accountType?: string;

  // CSD Account
  @ApiPropertyOptional({ description: 'CSD account number', example: 'CSD-2025-001234' })
  @IsOptional()
  @IsString()
  csdAccountNumber?: string;

  @ApiPropertyOptional({ description: 'CSD account type', example: 'INDIVIDUAL', enum: ['INDIVIDUAL', 'JOINT', 'CORPORATE'] })
  @IsOptional()
  @IsString()
  csdAccountType?: string;

  @ApiPropertyOptional({ description: 'Nominee name for the account', example: 'Ama Asante' })
  @IsOptional()
  @IsString()
  nomineeName?: string;

  @ApiPropertyOptional({ description: 'Relationship with nominee', example: 'Spouse' })
  @IsOptional()
  @IsString()
  nomineeRelationship?: string;

  @ApiPropertyOptional({ description: 'Beneficiary declaration acceptance', example: true })
  @IsOptional()
  @IsBoolean()
  beneficiaryDeclaration?: boolean;

  // Documents
  @ApiPropertyOptional({ description: 'KYC supporting documents', type: [DocumentUploadDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DocumentUploadDto)
  documents?: DocumentUploadDto[];
}

