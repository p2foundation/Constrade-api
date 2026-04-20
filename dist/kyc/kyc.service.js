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
var KycService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KycService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notification_service_1 = require("../notification/notification.service");
const audit_service_1 = require("../common/services/audit.service");
let KycService = KycService_1 = class KycService {
    prisma;
    notificationService;
    auditService;
    logger = new common_1.Logger(KycService_1.name);
    constructor(prisma, notificationService, auditService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }
    async uploadDocument(userId, createKycDocumentDto) {
        const { documentType, documentUrl } = createKycDocumentDto;
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const existingDocument = await this.prisma.kycDocument.findFirst({
            where: {
                userId,
                documentType,
                status: {
                    not: 'REJECTED',
                },
            },
        });
        if (existingDocument) {
            throw new common_1.BadRequestException(`Document of type ${documentType} already exists`);
        }
        const document = await this.prisma.kycDocument.create({
            data: {
                userId,
                documentType,
                documentUrl,
                status: 'PENDING',
            },
        });
        await this.checkKycCompletion(userId);
        this.logger.log(`User ${userId} uploaded KYC document: ${documentType}`);
        return document;
    }
    async getUserDocuments(userId) {
        return this.prisma.kycDocument.findMany({
            where: { userId },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async getUserKycData(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                title: true,
                firstName: true,
                lastName: true,
                maritalStatus: true,
                dateOfBirth: true,
                placeOfBirth: true,
                nationality: true,
                residentialStatus: true,
                mothersMaidenName: true,
                phone: true,
                email: true,
                address: true,
                city: true,
                postalCode: true,
                ghanaCardNumber: true,
                tinNumber: true,
                occupation: true,
                employerName: true,
                employmentStatus: true,
                jobTitle: true,
                totalMonthlyIncome: true,
                sourceOfFunds: true,
                investmentObjective: true,
                riskTolerance: true,
                bankName: true,
                bankAccountNumber: true,
                bankBranch: true,
                csdAccountNumber: true,
                kycStatus: true,
                kycSubmittedAt: true,
                isKycVerified: true,
                kycDocuments: {
                    select: {
                        id: true,
                        documentType: true,
                        documentUrl: true,
                        status: true,
                        rejectionReason: true,
                        createdAt: true,
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return {
            ...user,
            dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString().split('T')[0] : null,
            kycSubmittedAt: user.kycSubmittedAt ? user.kycSubmittedAt.toISOString() : null,
            annualIncome: user.totalMonthlyIncome,
            accountName: '',
            accountType: '',
            region: '',
            passportNumber: '',
            employerAddress: '',
            employmentSector: '',
            csdAccountType: 'INDIVIDUAL',
            nomineeName: '',
            nomineeRelationship: '',
            beneficiaryDeclaration: false,
        };
    }
    async getDocumentById(documentId, userId, isAdmin = false) {
        const document = await this.prisma.kycDocument.findUnique({
            where: { id: documentId },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        if (!document) {
            throw new common_1.NotFoundException('Document not found');
        }
        if (!isAdmin && document.userId !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return document;
    }
    async updateDocumentStatus(documentId, updateKycStatusDto, reviewerId) {
        const { status, rejectionReason } = updateKycStatusDto;
        const document = await this.prisma.kycDocument.findUnique({
            where: { id: documentId },
            include: {
                user: true,
            },
        });
        if (!document) {
            throw new common_1.NotFoundException('Document not found');
        }
        const updatedDocument = await this.prisma.kycDocument.update({
            where: { id: documentId },
            data: {
                status,
                reviewedBy: reviewerId,
                reviewedAt: new Date(),
                rejectionReason: status === 'REJECTED' ? rejectionReason : null,
            },
        });
        await this.updateUserKycStatus(document.userId);
        await this.notificationService.sendKycStatusNotification(document.userId, status, rejectionReason);
        this.logger.log(`Document ${documentId} status updated to ${status} by reviewer ${reviewerId}`);
        return updatedDocument;
    }
    async getPendingKycApplications() {
        return this.prisma.kycDocument.findMany({
            where: {
                status: 'PENDING',
            },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        ghanaCardNumber: true,
                        tinNumber: true,
                        isKycVerified: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });
    }
    async getKycStatistics() {
        const [totalPending, totalVerified, totalRejected, totalUnderReview,] = await Promise.all([
            this.prisma.kycDocument.count({
                where: { status: 'PENDING' },
            }),
            this.prisma.kycDocument.count({
                where: { status: 'VERIFIED' },
            }),
            this.prisma.kycDocument.count({
                where: { status: 'REJECTED' },
            }),
            this.prisma.kycDocument.count({
                where: { status: 'UNDER_REVIEW' },
            }),
        ]);
        const totalUsers = await this.prisma.user.count();
        const verifiedUsers = await this.prisma.user.count({
            where: { isKycVerified: true },
        });
        return {
            totalDocuments: totalPending + totalVerified + totalRejected + totalUnderReview,
            pending: totalPending,
            verified: totalVerified,
            rejected: totalRejected,
            underReview: totalUnderReview,
            totalUsers,
            verifiedUsers,
            verificationRate: totalUsers > 0 ? (verifiedUsers / totalUsers) * 100 : 0,
        };
    }
    async deleteUserDocument(documentId, userId) {
        const document = await this.prisma.kycDocument.findUnique({
            where: { id: documentId },
        });
        if (!document) {
            throw new common_1.NotFoundException('Document not found');
        }
        if (document.userId !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        if (document.status === 'VERIFIED') {
            throw new common_1.BadRequestException('Cannot delete verified documents');
        }
        await this.prisma.kycDocument.delete({
            where: { id: documentId },
        });
        await this.updateUserKycStatus(userId);
        this.logger.log(`User ${userId} deleted document ${documentId}`);
        return { message: 'Document deleted successfully' };
    }
    async reuploadDocument(documentId, userId, documentUrl) {
        const document = await this.prisma.kycDocument.findUnique({
            where: { id: documentId },
        });
        if (!document) {
            throw new common_1.NotFoundException('Document not found');
        }
        if (document.userId !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        if (document.status === 'VERIFIED') {
            throw new common_1.BadRequestException('Cannot re-upload verified documents');
        }
        const updatedDocument = await this.prisma.kycDocument.update({
            where: { id: documentId },
            data: {
                documentUrl,
                status: 'PENDING',
                reviewedBy: null,
                reviewedAt: null,
                rejectionReason: null,
            },
        });
        await this.updateUserKycStatus(userId);
        this.logger.log(`User ${userId} re-uploaded document ${documentId}`);
        return updatedDocument;
    }
    async checkKycCompletion(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                kycDocuments: {
                    where: {
                        status: {
                            not: 'REJECTED',
                        },
                    },
                },
            },
        });
        if (!user)
            return;
        const requiredDocuments = [
            'GHANA_CARD_FRONT',
            'GHANA_CARD_BACK',
            'PROOF_OF_ADDRESS',
            'PASSPORT_PHOTO',
        ];
        const uploadedDocuments = user.kycDocuments.map(doc => doc.documentType);
        const hasAllDocuments = requiredDocuments.every(doc => uploadedDocuments.includes(doc));
        if (hasAllDocuments && !user.isKycVerified) {
            await this.notificationService.sendKycStatusNotification(userId, 'UNDER_REVIEW', 'Your KYC documents are ready for review');
        }
    }
    async updateUserKycStatus(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                kycDocuments: true,
            },
        });
        if (!user)
            return;
        const requiredDocuments = [
            'GHANA_CARD_FRONT',
            'GHANA_CARD_BACK',
            'PROOF_OF_ADDRESS',
            'PASSPORT_PHOTO',
        ];
        const verifiedDocuments = user.kycDocuments.filter(doc => doc.status === 'VERIFIED' && requiredDocuments.includes(doc.documentType));
        const rejectedDocuments = user.kycDocuments.filter(doc => doc.status === 'REJECTED' && requiredDocuments.includes(doc.documentType));
        const isFullyVerified = verifiedDocuments.length === requiredDocuments.length;
        const hasRejections = rejectedDocuments.length > 0;
        let newKycStatus = user.isKycVerified;
        if (isFullyVerified && !user.isKycVerified) {
            newKycStatus = true;
        }
        else if (hasRejections && user.isKycVerified) {
            newKycStatus = false;
        }
        if (newKycStatus !== user.isKycVerified) {
            await this.prisma.user.update({
                where: { id: userId },
                data: { isKycVerified: newKycStatus },
            });
            this.logger.log(`User ${userId} KYC status updated to ${newKycStatus}`);
        }
    }
    async getRequiredDocumentsList(userRole = 'USER') {
        const individualRequirements = [
            {
                type: 'GHANA_CARD_FRONT',
                name: 'Ghana Card (Front)',
                description: 'Clear photo of the front side of your Ghana Card',
                required: true,
            },
            {
                type: 'GHANA_CARD_BACK',
                name: 'Ghana Card (Back)',
                description: 'Clear photo of the back side of your Ghana Card',
                required: true,
            },
            {
                type: 'PROOF_OF_ADDRESS',
                name: 'Proof of Address',
                description: 'Utility bill or bank statement (not older than 3 months)',
                required: true,
            },
            {
                type: 'PASSPORT_PHOTO',
                name: 'Passport Photograph',
                description: 'Recent passport-sized photograph',
                required: true,
            },
        ];
        const institutionalRequirements = [
            ...individualRequirements,
            {
                type: 'CERTIFICATE_OF_INCORPORATION',
                name: 'Certificate of Incorporation',
                description: 'Company registration certificate',
                required: true,
            },
            {
                type: 'BOARD_RESOLUTION',
                name: 'Board Resolution',
                description: 'Resolution authorizing securities trading',
                required: true,
            },
            {
                type: 'DIRECTORS_ID',
                name: 'Directors\' ID Documents',
                description: 'Ghana Cards of all directors',
                required: true,
            },
        ];
        return userRole === 'INSTITUTION' ? institutionalRequirements : individualRequirements;
    }
    async validateGhanaCardNumber(cardNumber) {
        const ghanaCardRegex = /^GHA-\d{9}-\d{1}$/;
        return ghanaCardRegex.test(cardNumber);
    }
    async validateTinNumber(tinNumber) {
        const tinRegex = /^[P|C]\d{8}[A-Z0-9]$/;
        return tinRegex.test(tinNumber);
    }
    async submitKyc(userId, submitKycDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { kycDocuments: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.kycStatus === 'APPROVED' || user.kycStatus === 'UNDER_REVIEW') {
            throw new common_1.BadRequestException('KYC application has already been submitted and is under review');
        }
        const updateData = {
            title: submitKycDto.title,
            firstName: submitKycDto.firstName,
            lastName: submitKycDto.lastName,
            maritalStatus: submitKycDto.maritalStatus,
            dateOfBirth: submitKycDto.dateOfBirth ? new Date(submitKycDto.dateOfBirth) : undefined,
            placeOfBirth: submitKycDto.placeOfBirth,
            nationality: submitKycDto.nationality || 'Ghanaian',
            residentialStatus: submitKycDto.residentialStatus,
            mothersMaidenName: submitKycDto.mothersMaidenName,
            phone: submitKycDto.phone || user.phone,
            address: submitKycDto.address,
            city: submitKycDto.city,
            postalCode: submitKycDto.postalCode,
            ghanaCardNumber: submitKycDto.ghanaCardNumber,
            passportNumber: submitKycDto.passportNumber,
            tinNumber: submitKycDto.tinNumber,
            occupation: submitKycDto.occupation,
            employerName: submitKycDto.employerName,
            employmentStatus: submitKycDto.employmentStatus,
            jobTitle: submitKycDto.jobTitle,
            sourceOfFunds: submitKycDto.sourceOfFunds,
            investmentObjective: submitKycDto.investmentObjective,
            riskTolerance: submitKycDto.riskTolerance,
            totalMonthlyIncome: submitKycDto.annualIncome,
            bankName: submitKycDto.bankName,
            bankAccountNumber: submitKycDto.accountNumber,
            bankBranch: submitKycDto.bankBranch,
            csdAccountNumber: submitKycDto.csdAccountNumber,
            kycStatus: 'PENDING',
            kycSubmittedAt: new Date(),
        };
        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: updateData,
        });
        if (submitKycDto.documents && submitKycDto.documents.length > 0) {
            for (const doc of submitKycDto.documents) {
                const existingDoc = await this.prisma.kycDocument.findFirst({
                    where: {
                        userId,
                        documentType: doc.documentType,
                        status: { not: 'REJECTED' },
                    },
                });
                if (!existingDoc) {
                    await this.prisma.kycDocument.create({
                        data: {
                            userId,
                            documentType: doc.documentType,
                            documentUrl: doc.fileUrl,
                            status: 'PENDING',
                        },
                    });
                }
                else {
                    await this.prisma.kycDocument.update({
                        where: { id: existingDoc.id },
                        data: {
                            documentUrl: doc.fileUrl,
                            status: 'PENDING',
                            reviewedBy: null,
                            reviewedAt: null,
                            rejectionReason: null,
                        },
                    });
                }
            }
        }
        await this.checkKycCompletion(userId);
        await this.notificationService.sendKycStatusNotification(userId, 'PENDING', 'Your KYC application has been submitted and is pending review');
        await this.auditService.log({
            userId,
            action: audit_service_1.AuditAction.KYC_SUBMIT,
            entityType: 'User',
            entityId: userId,
            newValue: {
                kycStatus: 'PENDING',
                documentsCount: submitKycDto.documents?.length || 0,
                submittedAt: new Date().toISOString(),
            },
        });
        this.logger.log(`User ${userId} submitted KYC application`);
        return {
            success: true,
            message: 'KYC application submitted successfully',
            kycStatus: updatedUser.kycStatus,
            submittedAt: updatedUser.kycSubmittedAt,
        };
    }
};
exports.KycService = KycService;
exports.KycService = KycService = KycService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService,
        audit_service_1.AuditService])
], KycService);
//# sourceMappingURL=kyc.service.js.map