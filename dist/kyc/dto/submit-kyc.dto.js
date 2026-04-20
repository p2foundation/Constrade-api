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
exports.SubmitKycDto = exports.DocumentUploadDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class DocumentUploadDto {
    documentType;
    fileUrl;
}
exports.DocumentUploadDto = DocumentUploadDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Document type', example: 'GHANA_CARD', enum: ['GHANA_CARD', 'PASSPORT', 'TIN_CERTIFICATE', 'UTILITY_BILL', 'BANK_STATEMENT', 'SELFIE'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], DocumentUploadDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'URL of the uploaded document file', example: 'https://storage.example.com/kyc/docs/ghana-card-front-abc123.jpg' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], DocumentUploadDto.prototype, "fileUrl", void 0);
class SubmitKycDto {
    title;
    firstName;
    lastName;
    maritalStatus;
    dateOfBirth;
    placeOfBirth;
    nationality;
    residentialStatus;
    mothersMaidenName;
    phone;
    email;
    address;
    city;
    region;
    postalCode;
    ghanaCardNumber;
    passportNumber;
    idExpiryDate;
    tinNumber;
    occupation;
    employmentSector;
    employerName;
    employerAddress;
    jobTitle;
    employmentStatus;
    annualIncome;
    sourceOfFunds;
    investmentObjective;
    riskTolerance;
    bankName;
    accountName;
    accountNumber;
    bankBranch;
    accountType;
    csdAccountNumber;
    csdAccountType;
    nomineeName;
    nomineeRelationship;
    beneficiaryDeclaration;
    documents;
}
exports.SubmitKycDto = SubmitKycDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Title', example: 'Mr', enum: ['Dr', 'Prof', 'Mr', 'Mrs', 'Ms', 'Other'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'First name', example: 'Kwame' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Last name', example: 'Asante' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Marital status', example: 'SINGLE', enum: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "maritalStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Date of birth', example: '1990-05-15', format: 'date' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "dateOfBirth", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Place of birth', example: 'Kumasi' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "placeOfBirth", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Nationality', example: 'Ghanaian' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "nationality", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Residential status', example: 'RESIDENT', enum: ['RESIDENT', 'NON_RESIDENT', 'DUAL_CITIZEN'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "residentialStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: "Mother's maiden name", example: 'Osei' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "mothersMaidenName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Phone number with country code', example: '+233241234567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Email address', example: 'kwame.asante@example.com', format: 'email' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Residential address', example: '12 Independence Avenue' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'City', example: 'Accra' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "city", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Region', example: 'Greater Accra' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "region", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Postal code', example: 'GA-123-4567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "postalCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Ghana Card number', example: 'GHA-123456789-0' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "ghanaCardNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Passport number', example: 'G1234567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "passportNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'ID document expiry date', example: '2030-12-31', format: 'date' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "idExpiryDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Tax Identification Number', example: 'TIN-001234567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "tinNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Occupation', example: 'Accountant' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "occupation", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Employment sector', example: 'Financial Services' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "employmentSector", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Employer name', example: 'Ghana Commercial Bank' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "employerName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Employer address', example: '5 Cantonments Road, Accra' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "employerAddress", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Job title', example: 'Senior Accountant' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "jobTitle", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Employment status', example: 'EMPLOYED', enum: ['EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'RETIRED', 'STUDENT'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "employmentStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Annual income range in GHS', example: '50000-100000' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "annualIncome", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Source of funds', example: 'SALARY', enum: ['SALARY', 'BUSINESS', 'INVESTMENT', 'INHERITANCE', 'OTHER'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "sourceOfFunds", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Investment objective', example: 'CAPITAL_PRESERVATION', enum: ['CAPITAL_PRESERVATION', 'INCOME', 'GROWTH', 'SPECULATION'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "investmentObjective", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Risk tolerance level', example: 'MODERATE', enum: ['LOW', 'MODERATE', 'HIGH', 'AGGRESSIVE'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "riskTolerance", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank name', example: 'Ghana Commercial Bank' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "bankName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank account holder name', example: 'Kwame Asante' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "accountName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank account number', example: '1234567890' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "accountNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank branch', example: 'Accra Main Branch' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "bankBranch", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank account type', example: 'SAVINGS', enum: ['SAVINGS', 'CURRENT', 'FIXED_DEPOSIT'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "accountType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'CSD account number', example: 'CSD-2025-001234' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "csdAccountNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'CSD account type', example: 'INDIVIDUAL', enum: ['INDIVIDUAL', 'JOINT', 'CORPORATE'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "csdAccountType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Nominee name for the account', example: 'Ama Asante' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "nomineeName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Relationship with nominee', example: 'Spouse' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitKycDto.prototype, "nomineeRelationship", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Beneficiary declaration acceptance', example: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], SubmitKycDto.prototype, "beneficiaryDeclaration", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'KYC supporting documents', type: [DocumentUploadDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => DocumentUploadDto),
    __metadata("design:type", Array)
], SubmitKycDto.prototype, "documents", void 0);
//# sourceMappingURL=submit-kyc.dto.js.map