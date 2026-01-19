export declare class DocumentUploadDto {
    documentType: string;
    fileUrl: string;
}
export declare class SubmitKycDto {
    title?: string;
    firstName: string;
    lastName: string;
    maritalStatus?: string;
    dateOfBirth?: string;
    placeOfBirth?: string;
    nationality?: string;
    residentialStatus?: string;
    mothersMaidenName?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    region?: string;
    postalCode?: string;
    ghanaCardNumber?: string;
    passportNumber?: string;
    idExpiryDate?: string;
    tinNumber?: string;
    occupation?: string;
    employmentSector?: string;
    employerName?: string;
    employerAddress?: string;
    jobTitle?: string;
    employmentStatus?: string;
    annualIncome?: string;
    sourceOfFunds?: string;
    investmentObjective?: string;
    riskTolerance?: string;
    bankName?: string;
    accountName?: string;
    accountNumber?: string;
    bankBranch?: string;
    accountType?: string;
    csdAccountNumber?: string;
    csdAccountType?: string;
    nomineeName?: string;
    nomineeRelationship?: string;
    beneficiaryDeclaration?: boolean;
    documents?: DocumentUploadDto[];
}
