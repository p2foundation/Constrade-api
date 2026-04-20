import { KycService } from './kyc.service';
import { CreateKycDocumentDto } from './dto/create-kyc-document.dto';
import { UpdateKycStatusDto } from './dto/update-kyc-status.dto';
import { SubmitKycDto } from './dto/submit-kyc.dto';
export declare class KycController {
    private readonly kycService;
    constructor(kycService: KycService);
    uploadDocument(createKycDocumentDto: CreateKycDocumentDto, userId: string, file: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        updatedAt: Date;
        documentType: string;
        documentUrl: string;
        rejectionReason: string | null;
        reviewedBy: string | null;
        reviewedAt: Date | null;
    }>;
    getUserDocuments(userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        updatedAt: Date;
        documentType: string;
        documentUrl: string;
        rejectionReason: string | null;
        reviewedBy: string | null;
        reviewedAt: Date | null;
    }[]>;
    getKycData(userId: string): Promise<{
        dateOfBirth: string | null;
        kycSubmittedAt: string | null;
        annualIncome: string | null;
        accountName: string;
        accountType: string;
        region: string;
        passportNumber: string;
        employerAddress: string;
        employmentSector: string;
        csdAccountType: string;
        nomineeName: string;
        nomineeRelationship: string;
        beneficiaryDeclaration: boolean;
        title: string | null;
        email: string;
        firstName: string | null;
        lastName: string | null;
        jobTitle: string | null;
        phone: string | null;
        ghanaCardNumber: string | null;
        tinNumber: string | null;
        address: string | null;
        city: string | null;
        postalCode: string | null;
        isKycVerified: boolean;
        csdAccountNumber: string | null;
        bankAccountNumber: string | null;
        bankBranch: string | null;
        bankName: string | null;
        employerName: string | null;
        employmentStatus: string | null;
        investmentObjective: string | null;
        kycStatus: string;
        maritalStatus: string | null;
        mothersMaidenName: string | null;
        nationality: string;
        occupation: string | null;
        placeOfBirth: string | null;
        residentialStatus: string | null;
        riskTolerance: string | null;
        sourceOfFunds: string | null;
        totalMonthlyIncome: string | null;
        kycDocuments: {
            id: string;
            createdAt: Date;
            status: string;
            documentType: string;
            documentUrl: string;
            rejectionReason: string | null;
        }[];
    }>;
    getDocument(id: string, userId: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        updatedAt: Date;
        documentType: string;
        documentUrl: string;
        rejectionReason: string | null;
        reviewedBy: string | null;
        reviewedAt: Date | null;
    }>;
    reuploadDocument(id: string, userId: string, file: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        updatedAt: Date;
        documentType: string;
        documentUrl: string;
        rejectionReason: string | null;
        reviewedBy: string | null;
        reviewedAt: Date | null;
    }>;
    deleteDocument(id: string, userId: string): Promise<{
        message: string;
    }>;
    getRequiredDocuments(role?: string): Promise<{
        type: string;
        name: string;
        description: string;
        required: boolean;
    }[]>;
    validateGhanaCard(cardNumber: string): {
        isValid: Promise<boolean>;
        cardNumber: string;
    };
    validateTin(tinNumber: string): {
        isValid: Promise<boolean>;
        tinNumber: string;
    };
    submitKyc(userId: string, submitKycDto: SubmitKycDto): Promise<{
        success: boolean;
        message: string;
        kycStatus: string;
        submittedAt: Date | null;
    }>;
    getPendingApplications(): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            ghanaCardNumber: string | null;
            tinNumber: string | null;
            isKycVerified: boolean;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        updatedAt: Date;
        documentType: string;
        documentUrl: string;
        rejectionReason: string | null;
        reviewedBy: string | null;
        reviewedAt: Date | null;
    })[]>;
    getStatistics(): Promise<{
        totalDocuments: number;
        pending: number;
        verified: number;
        rejected: number;
        underReview: number;
        totalUsers: number;
        verifiedUsers: number;
        verificationRate: number;
    }>;
    getDocumentForReview(id: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        updatedAt: Date;
        documentType: string;
        documentUrl: string;
        rejectionReason: string | null;
        reviewedBy: string | null;
        reviewedAt: Date | null;
    }>;
    updateDocumentStatus(id: string, updateKycStatusDto: UpdateKycStatusDto, reviewerId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        updatedAt: Date;
        documentType: string;
        documentUrl: string;
        rejectionReason: string | null;
        reviewedBy: string | null;
        reviewedAt: Date | null;
    }>;
}
