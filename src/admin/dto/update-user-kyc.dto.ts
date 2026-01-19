import { IsOptional, IsString, IsBoolean, IsInt, IsDateString } from 'class-validator';

export class UpdateUserKycDto {
  // Personal Information
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  otherNames?: string;

  @IsOptional()
  @IsString()
  maidenName?: string;

  @IsOptional()
  @IsString()
  mothersMaidenName?: string;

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
  countryOfOrigin?: string;

  @IsOptional()
  @IsString()
  countryOfResidence?: string;

  @IsOptional()
  @IsString()
  residentPermitNumber?: string;

  @IsOptional()
  @IsDateString()
  permitIssueDate?: string;

  @IsOptional()
  @IsDateString()
  permitExpiryDate?: string;

  @IsOptional()
  @IsString()
  occupation?: string;

  @IsOptional()
  @IsString()
  profession?: string;

  // Contact Information
  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  postalCode?: string;

  @IsOptional()
  @IsString()
  gpsAddress?: string;

  @IsOptional()
  @IsString()
  mobileNumber1?: string;

  @IsOptional()
  @IsString()
  mobileNumber2?: string;

  @IsOptional()
  @IsString()
  workAddress?: string;

  @IsOptional()
  @IsString()
  workPhone?: string;

  @IsOptional()
  @IsString()
  emailAddress2?: string;

  // Emergency Contacts
  @IsOptional()
  @IsString()
  emergencyContactName1?: string;

  @IsOptional()
  @IsString()
  emergencyContactRelation1?: string;

  @IsOptional()
  @IsString()
  emergencyContactPhone1?: string;

  @IsOptional()
  @IsString()
  emergencyContactEmail1?: string;

  @IsOptional()
  @IsString()
  emergencyContactName2?: string;

  @IsOptional()
  @IsString()
  emergencyContactRelation2?: string;

  @IsOptional()
  @IsString()
  emergencyContactPhone2?: string;

  @IsOptional()
  @IsString()
  emergencyContactEmail2?: string;

  // Verification
  @IsOptional()
  @IsString()
  ghanaCardNumber?: string;

  @IsOptional()
  @IsString()
  tinNumber?: string;

  // Employment
  @IsOptional()
  @IsString()
  employmentStatus?: string;

  @IsOptional()
  @IsString()
  employerName?: string;

  @IsOptional()
  @IsInt()
  yearsOfEmployment?: number;

  @IsOptional()
  @IsString()
  totalMonthlyIncome?: string;

  @IsOptional()
  @IsString()
  sourceOfFunds?: string;

  // Investment Profile
  @IsOptional()
  @IsString()
  investmentObjective?: string;

  @IsOptional()
  @IsString()
  riskTolerance?: string;

  @IsOptional()
  @IsString()
  investmentHorizon?: string;

  @IsOptional()
  @IsString()
  investmentKnowledge?: string;

  // Bank Information
  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  bankBranch?: string;

  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @IsOptional()
  @IsString()
  bankSortCode?: string;

  // Additional Information
  @IsOptional()
  @IsBoolean()
  isPoliticallyExposed?: boolean;

  @IsOptional()
  @IsString()
  politicalExposureDetails?: string;

  @IsOptional()
  @IsBoolean()
  isUSPerson?: boolean;

  @IsOptional()
  @IsString()
  taxResidency?: string;

  @IsOptional()
  @IsString()
  foreignTaxId?: string;

  // CSD Account
  @IsOptional()
  @IsString()
  csdAccountNumber?: string;

  @IsOptional()
  @IsString()
  csdAccountStatus?: string;

  @IsOptional()
  @IsDateString()
  csdRegistrationDate?: string;
}
