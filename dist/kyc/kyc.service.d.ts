import { PrismaService } from '../prisma/prisma.service';
import { CreateKycDocumentDto } from './dto/create-kyc-document.dto';
import { UpdateKycStatusDto } from './dto/update-kyc-status.dto';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { NotificationService } from '../notification/notification.service';
import { AuditService } from '../common/services/audit.service';
export declare class KycService {
    private prisma;
    private notificationService;
    private auditService;
    private readonly logger;
    constructor(prisma: PrismaService, notificationService: NotificationService, auditService: AuditService);
    uploadDocument(userId: string, createKycDocumentDto: CreateKycDocumentDto): Promise<{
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
    getUserKycData(userId: string): Promise<{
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
    getDocumentById(documentId: string, userId?: string, isAdmin?: boolean): Promise<{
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
    updateDocumentStatus(documentId: string, updateKycStatusDto: UpdateKycStatusDto, reviewerId: string): Promise<{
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
    getPendingKycApplications(): Promise<({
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
    getKycStatistics(): Promise<{
        totalDocuments: number;
        pending: number;
        verified: number;
        rejected: number;
        underReview: number;
        totalUsers: number;
        verifiedUsers: number;
        verificationRate: number;
    }>;
    deleteUserDocument(documentId: string, userId: string): Promise<{
        message: string;
    }>;
    reuploadDocument(documentId: string, userId: string, documentUrl: string): Promise<{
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
    private checkKycCompletion;
    private updateUserKycStatus;
    getRequiredDocumentsList(userRole?: string): Promise<{
        type: string;
        name: string;
        description: string;
        required: boolean;
    }[]>;
    validateGhanaCardNumber(cardNumber: string): Promise<boolean>;
    validateTinNumber(tinNumber: string): Promise<boolean>;
    submitKyc(userId: string, submitKycDto: SubmitKycDto): Promise<{
        success: boolean;
        message: string;
        kycStatus: string;
        submittedAt: Date | null;
    }>;
}
