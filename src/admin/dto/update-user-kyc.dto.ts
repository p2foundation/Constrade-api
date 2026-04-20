import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, IsInt, IsDateString } from 'class-validator';

export class UpdateUserKycDto {
  // Personal Information
  @ApiPropertyOptional({ description: 'Title', example: 'Mr', enum: ['Dr', 'Prof', 'Mr', 'Mrs', 'Ms', 'Other'] })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'First name', example: 'Kwame' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ description: 'Last name', example: 'Asante' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ description: 'Other names', example: 'Kofi' })
  @IsOptional()
  @IsString()
  otherNames?: string;

  @ApiPropertyOptional({ description: 'Maiden name', example: 'Mensah' })
  @IsOptional()
  @IsString()
  maidenName?: string;

  @ApiPropertyOptional({ description: "Mother's maiden name", example: 'Osei' })
  @IsOptional()
  @IsString()
  mothersMaidenName?: string;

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

  @ApiPropertyOptional({ description: 'Country of origin', example: 'Ghana' })
  @IsOptional()
  @IsString()
  countryOfOrigin?: string;

  @ApiPropertyOptional({ description: 'Country of residence', example: 'Ghana' })
  @IsOptional()
  @IsString()
  countryOfResidence?: string;

  @ApiPropertyOptional({ description: 'Resident permit number (for non-residents)', example: 'RP-2025-001234' })
  @IsOptional()
  @IsString()
  residentPermitNumber?: string;

  @ApiPropertyOptional({ description: 'Permit issue date', example: '2024-01-15', format: 'date' })
  @IsOptional()
  @IsDateString()
  permitIssueDate?: string;

  @ApiPropertyOptional({ description: 'Permit expiry date', example: '2026-01-15', format: 'date' })
  @IsOptional()
  @IsDateString()
  permitExpiryDate?: string;

  @ApiPropertyOptional({ description: 'Occupation', example: 'Accountant' })
  @IsOptional()
  @IsString()
  occupation?: string;

  @ApiPropertyOptional({ description: 'Profession', example: 'Chartered Accountant' })
  @IsOptional()
  @IsString()
  profession?: string;

  // Contact Information
  @ApiPropertyOptional({ description: 'Phone number', example: '+233241234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Residential address', example: '12 Independence Avenue' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'City', example: 'Accra' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'Postal code', example: 'GA-123-4567' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional({ description: 'Ghana GPS address', example: 'GA-456-7890' })
  @IsOptional()
  @IsString()
  gpsAddress?: string;

  @ApiPropertyOptional({ description: 'Primary mobile number', example: '+233241234567' })
  @IsOptional()
  @IsString()
  mobileNumber1?: string;

  @ApiPropertyOptional({ description: 'Secondary mobile number', example: '+233201234567' })
  @IsOptional()
  @IsString()
  mobileNumber2?: string;

  @ApiPropertyOptional({ description: 'Work address', example: '5 Cantonments Road, Accra' })
  @IsOptional()
  @IsString()
  workAddress?: string;

  @ApiPropertyOptional({ description: 'Work phone number', example: '+233302123456' })
  @IsOptional()
  @IsString()
  workPhone?: string;

  @ApiPropertyOptional({ description: 'Secondary email address', example: 'kwame.work@company.com' })
  @IsOptional()
  @IsString()
  emailAddress2?: string;

  // Emergency Contacts
  @ApiPropertyOptional({ description: 'Emergency contact 1 name', example: 'Ama Asante' })
  @IsOptional()
  @IsString()
  emergencyContactName1?: string;

  @ApiPropertyOptional({ description: 'Emergency contact 1 relationship', example: 'Spouse' })
  @IsOptional()
  @IsString()
  emergencyContactRelation1?: string;

  @ApiPropertyOptional({ description: 'Emergency contact 1 phone', example: '+233241234568' })
  @IsOptional()
  @IsString()
  emergencyContactPhone1?: string;

  @ApiPropertyOptional({ description: 'Emergency contact 1 email', example: 'ama.asante@example.com' })
  @IsOptional()
  @IsString()
  emergencyContactEmail1?: string;

  @ApiPropertyOptional({ description: 'Emergency contact 2 name', example: 'Yaw Mensah' })
  @IsOptional()
  @IsString()
  emergencyContactName2?: string;

  @ApiPropertyOptional({ description: 'Emergency contact 2 relationship', example: 'Sibling' })
  @IsOptional()
  @IsString()
  emergencyContactRelation2?: string;

  @ApiPropertyOptional({ description: 'Emergency contact 2 phone', example: '+233241234569' })
  @IsOptional()
  @IsString()
  emergencyContactPhone2?: string;

  @ApiPropertyOptional({ description: 'Emergency contact 2 email', example: 'yaw.mensah@example.com' })
  @IsOptional()
  @IsString()
  emergencyContactEmail2?: string;

  // Verification
  @ApiPropertyOptional({ description: 'Ghana Card number', example: 'GHA-123456789-0' })
  @IsOptional()
  @IsString()
  ghanaCardNumber?: string;

  @ApiPropertyOptional({ description: 'Tax Identification Number', example: 'TIN-001234567' })
  @IsOptional()
  @IsString()
  tinNumber?: string;

  // Employment
  @ApiPropertyOptional({ description: 'Employment status', example: 'EMPLOYED', enum: ['EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'RETIRED', 'STUDENT'] })
  @IsOptional()
  @IsString()
  employmentStatus?: string;

  @ApiPropertyOptional({ description: 'Employer name', example: 'Ghana Commercial Bank' })
  @IsOptional()
  @IsString()
  employerName?: string;

  @ApiPropertyOptional({ description: 'Years of employment', example: 5 })
  @IsOptional()
  @IsInt()
  yearsOfEmployment?: number;

  @ApiPropertyOptional({ description: 'Total monthly income range', example: '5000-10000', enum: ['0-1000', '1000-5000', '5000-10000', '10000-50000', '50000+'] })
  @IsOptional()
  @IsString()
  totalMonthlyIncome?: string;

  @ApiPropertyOptional({ description: 'Source of funds', example: 'SALARY', enum: ['SALARY', 'BUSINESS', 'INVESTMENT', 'INHERITANCE', 'OTHER'] })
  @IsOptional()
  @IsString()
  sourceOfFunds?: string;

  // Investment Profile
  @ApiPropertyOptional({ description: 'Investment objective', example: 'CAPITAL_PRESERVATION', enum: ['CAPITAL_PRESERVATION', 'INCOME', 'GROWTH', 'SPECULATION'] })
  @IsOptional()
  @IsString()
  investmentObjective?: string;

  @ApiPropertyOptional({ description: 'Risk tolerance', example: 'MODERATE', enum: ['LOW', 'MODERATE', 'HIGH', 'AGGRESSIVE'] })
  @IsOptional()
  @IsString()
  riskTolerance?: string;

  @ApiPropertyOptional({ description: 'Investment horizon', example: '1-3_YEARS', enum: ['LESS_THAN_1_YEAR', '1-3_YEARS', '3-5_YEARS', '5-10_YEARS', 'MORE_THAN_10_YEARS'] })
  @IsOptional()
  @IsString()
  investmentHorizon?: string;

  @ApiPropertyOptional({ description: 'Investment knowledge level', example: 'INTERMEDIATE', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] })
  @IsOptional()
  @IsString()
  investmentKnowledge?: string;

  // Bank Information
  @ApiPropertyOptional({ description: 'Bank name', example: 'Ghana Commercial Bank' })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional({ description: 'Bank branch', example: 'Accra Main Branch' })
  @IsOptional()
  @IsString()
  bankBranch?: string;

  @ApiPropertyOptional({ description: 'Bank account number', example: '1234567890' })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiPropertyOptional({ description: 'Bank sort code', example: '040100' })
  @IsOptional()
  @IsString()
  bankSortCode?: string;

  // Additional Information
  @ApiPropertyOptional({ description: 'Is the person a Politically Exposed Person (PEP)?', example: false })
  @IsOptional()
  @IsBoolean()
  isPoliticallyExposed?: boolean;

  @ApiPropertyOptional({ description: 'Details of political exposure', example: 'Former member of parliament' })
  @IsOptional()
  @IsString()
  politicalExposureDetails?: string;

  @ApiPropertyOptional({ description: 'Is the person a US person (FATCA)?', example: false })
  @IsOptional()
  @IsBoolean()
  isUSPerson?: boolean;

  @ApiPropertyOptional({ description: 'Country of tax residency', example: 'Ghana' })
  @IsOptional()
  @IsString()
  taxResidency?: string;

  @ApiPropertyOptional({ description: 'Foreign tax identification number', example: 'US-TIN-123456789' })
  @IsOptional()
  @IsString()
  foreignTaxId?: string;

  // CSD Account
  @ApiPropertyOptional({ description: 'CSD account number', example: 'CSD-2025-001234' })
  @IsOptional()
  @IsString()
  csdAccountNumber?: string;

  @ApiPropertyOptional({ description: 'CSD account status', example: 'ACTIVE', enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'CLOSED'] })
  @IsOptional()
  @IsString()
  csdAccountStatus?: string;

  @ApiPropertyOptional({ description: 'CSD registration date', example: '2025-01-15', format: 'date' })
  @IsOptional()
  @IsDateString()
  csdRegistrationDate?: string;
}
