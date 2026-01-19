import { IsString, IsOptional, IsBoolean, IsEmail, IsDateString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class DocumentUploadDto {
  @IsString()
  documentType: string;

  @IsString()
  fileUrl: string;
}

export class SubmitKycDto {
  // Personal Information
  @IsOptional()
  @IsString()
  title?: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsOptional()
  @IsString()
  maritalStatus?: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  placeOfBirth?: string;

  @IsOptional()
  @IsString()
  nationality?: string;

  @IsOptional()
  @IsString()
  residentialStatus?: string;

  @IsOptional()
  @IsString()
  mothersMaidenName?: string;

  // Contact Information
  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  region?: string;

  @IsOptional()
  @IsString()
  postalCode?: string;

  // Identification
  @IsOptional()
  @IsString()
  ghanaCardNumber?: string;

  @IsOptional()
  @IsString()
  passportNumber?: string;

  @IsOptional()
  @IsDateString()
  idExpiryDate?: string;

  // Tax Information
  @IsOptional()
  @IsString()
  tinNumber?: string;

  // Employment Information
  @IsOptional()
  @IsString()
  occupation?: string;

  @IsOptional()
  @IsString()
  employmentSector?: string;

  @IsOptional()
  @IsString()
  employerName?: string;

  @IsOptional()
  @IsString()
  employerAddress?: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;

  @IsOptional()
  @IsString()
  employmentStatus?: string;

  // Financial Information
  @IsOptional()
  @IsString()
  annualIncome?: string;

  @IsOptional()
  @IsString()
  sourceOfFunds?: string;

  @IsOptional()
  @IsString()
  investmentObjective?: string;

  @IsOptional()
  @IsString()
  riskTolerance?: string;

  // Bank Information
  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  accountName?: string;

  @IsOptional()
  @IsString()
  accountNumber?: string;

  @IsOptional()
  @IsString()
  bankBranch?: string;

  @IsOptional()
  @IsString()
  accountType?: string;

  // CSD Account
  @IsOptional()
  @IsString()
  csdAccountNumber?: string;

  @IsOptional()
  @IsString()
  csdAccountType?: string;

  @IsOptional()
  @IsString()
  nomineeName?: string;

  @IsOptional()
  @IsString()
  nomineeRelationship?: string;

  @IsOptional()
  @IsBoolean()
  beneficiaryDeclaration?: boolean;

  // Documents
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DocumentUploadDto)
  documents?: DocumentUploadDto[];
}

