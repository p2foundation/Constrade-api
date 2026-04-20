"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateUserKycDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class UpdateUserKycDto {
    title;
    firstName;
    lastName;
    otherNames;
    maidenName;
    mothersMaidenName;
    maritalStatus;
    dateOfBirth;
    placeOfBirth;
    nationality;
    residentialStatus;
    countryOfOrigin;
    countryOfResidence;
    residentPermitNumber;
    permitIssueDate;
    permitExpiryDate;
    occupation;
    profession;
    phone;
    address;
    city;
    postalCode;
    gpsAddress;
    mobileNumber1;
    mobileNumber2;
    workAddress;
    workPhone;
    emailAddress2;
    emergencyContactName1;
    emergencyContactRelation1;
    emergencyContactPhone1;
    emergencyContactEmail1;
    emergencyContactName2;
    emergencyContactRelation2;
    emergencyContactPhone2;
    emergencyContactEmail2;
    ghanaCardNumber;
    tinNumber;
    employmentStatus;
    employerName;
    yearsOfEmployment;
    totalMonthlyIncome;
    sourceOfFunds;
    investmentObjective;
    riskTolerance;
    investmentHorizon;
    investmentKnowledge;
    bankName;
    bankBranch;
    bankAccountNumber;
    bankSortCode;
    isPoliticallyExposed;
    politicalExposureDetails;
    isUSPerson;
    taxResidency;
    foreignTaxId;
    csdAccountNumber;
    csdAccountStatus;
    csdRegistrationDate;
}
exports.UpdateUserKycDto = UpdateUserKycDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Title', example: 'Mr', enum: ['Dr', 'Prof', 'Mr', 'Mrs', 'Ms', 'Other'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'First name', example: 'Kwame' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Last name', example: 'Asante' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Other names', example: 'Kofi' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "otherNames", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Maiden name', example: 'Mensah' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "maidenName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: "Mother's maiden name", example: 'Osei' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "mothersMaidenName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Marital status', example: 'SINGLE', enum: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "maritalStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Date of birth', example: '1990-05-15', format: 'date' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "dateOfBirth", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Place of birth', example: 'Kumasi' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "placeOfBirth", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Nationality', example: 'Ghanaian' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "nationality", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Residential status', example: 'RESIDENT', enum: ['RESIDENT', 'NON_RESIDENT', 'DUAL_CITIZEN'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "residentialStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Country of origin', example: 'Ghana' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "countryOfOrigin", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Country of residence', example: 'Ghana' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "countryOfResidence", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Resident permit number (for non-residents)', example: 'RP-2025-001234' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "residentPermitNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Permit issue date', example: '2024-01-15', format: 'date' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "permitIssueDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Permit expiry date', example: '2026-01-15', format: 'date' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "permitExpiryDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Occupation', example: 'Accountant' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "occupation", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Profession', example: 'Chartered Accountant' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "profession", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Phone number', example: '+233241234567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Residential address', example: '12 Independence Avenue' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'City', example: 'Accra' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "city", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Postal code', example: 'GA-123-4567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "postalCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Ghana GPS address', example: 'GA-456-7890' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "gpsAddress", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Primary mobile number', example: '+233241234567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "mobileNumber1", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Secondary mobile number', example: '+233201234567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "mobileNumber2", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Work address', example: '5 Cantonments Road, Accra' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "workAddress", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Work phone number', example: '+233302123456' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "workPhone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Secondary email address', example: 'kwame.work@company.com' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emailAddress2", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Emergency contact 1 name', example: 'Ama Asante' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emergencyContactName1", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Emergency contact 1 relationship', example: 'Spouse' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emergencyContactRelation1", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Emergency contact 1 phone', example: '+233241234568' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emergencyContactPhone1", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Emergency contact 1 email', example: 'ama.asante@example.com' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emergencyContactEmail1", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Emergency contact 2 name', example: 'Yaw Mensah' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emergencyContactName2", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Emergency contact 2 relationship', example: 'Sibling' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emergencyContactRelation2", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Emergency contact 2 phone', example: '+233241234569' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emergencyContactPhone2", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Emergency contact 2 email', example: 'yaw.mensah@example.com' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "emergencyContactEmail2", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Ghana Card number', example: 'GHA-123456789-0' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "ghanaCardNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Tax Identification Number', example: 'TIN-001234567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "tinNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Employment status', example: 'EMPLOYED', enum: ['EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'RETIRED', 'STUDENT'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "employmentStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Employer name', example: 'Ghana Commercial Bank' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "employerName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Years of employment', example: 5 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UpdateUserKycDto.prototype, "yearsOfEmployment", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Total monthly income range', example: '5000-10000', enum: ['0-1000', '1000-5000', '5000-10000', '10000-50000', '50000+'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "totalMonthlyIncome", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Source of funds', example: 'SALARY', enum: ['SALARY', 'BUSINESS', 'INVESTMENT', 'INHERITANCE', 'OTHER'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "sourceOfFunds", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Investment objective', example: 'CAPITAL_PRESERVATION', enum: ['CAPITAL_PRESERVATION', 'INCOME', 'GROWTH', 'SPECULATION'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "investmentObjective", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Risk tolerance', example: 'MODERATE', enum: ['LOW', 'MODERATE', 'HIGH', 'AGGRESSIVE'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "riskTolerance", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Investment horizon', example: '1-3_YEARS', enum: ['LESS_THAN_1_YEAR', '1-3_YEARS', '3-5_YEARS', '5-10_YEARS', 'MORE_THAN_10_YEARS'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "investmentHorizon", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Investment knowledge level', example: 'INTERMEDIATE', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "investmentKnowledge", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank name', example: 'Ghana Commercial Bank' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "bankName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank branch', example: 'Accra Main Branch' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "bankBranch", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank account number', example: '1234567890' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "bankAccountNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank sort code', example: '040100' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "bankSortCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Is the person a Politically Exposed Person (PEP)?', example: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateUserKycDto.prototype, "isPoliticallyExposed", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Details of political exposure', example: 'Former member of parliament' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "politicalExposureDetails", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Is the person a US person (FATCA)?', example: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateUserKycDto.prototype, "isUSPerson", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Country of tax residency', example: 'Ghana' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "taxResidency", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Foreign tax identification number', example: 'US-TIN-123456789' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "foreignTaxId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'CSD account number', example: 'CSD-2025-001234' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "csdAccountNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'CSD account status', example: 'ACTIVE', enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'CLOSED'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "csdAccountStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'CSD registration date', example: '2025-01-15', format: 'date' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], UpdateUserKycDto.prototype, "csdRegistrationDate", void 0);
//# sourceMappingURL=update-user-kyc.dto.js.map