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
var AdminKycService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminKycService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notification_service_1 = require("../notification/notification.service");
let AdminKycService = AdminKycService_1 = class AdminKycService {
    prisma;
    notificationService;
    logger = new common_1.Logger(AdminKycService_1.name);
    constructor(prisma, notificationService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
    }
    async getKycApplications(params) {
        const page = params?.page || 1;
        const limit = params?.limit || 20;
        const skip = (page - 1) * limit;
        const where = {
            deletedAt: null,
        };
        if (params?.status && params.status !== 'ALL') {
            where.kycStatus = params.status;
        }
        if (params?.accountType) {
            where.accountType = params.accountType;
        }
        if (params?.from || params?.to) {
            where.kycSubmittedAt = {};
            if (params.from) {
                where.kycSubmittedAt.gte = new Date(params.from);
            }
            if (params.to) {
                where.kycSubmittedAt.lte = new Date(params.to);
            }
        }
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                include: {
                    kycDocuments: {
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                },
                orderBy: {
                    kycSubmittedAt: 'desc',
                },
            }),
            this.prisma.user.count({ where }),
        ]);
        const applications = users.map(user => ({
            id: user.id,
            userId: user.id,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                accountType: user.accountType,
                csdAccountNumber: user.csdAccountNumber,
                csdAccountStatus: user.csdAccountStatus,
                csdRegistrationDate: user.csdRegistrationDate,
            },
            status: user.kycStatus,
            documents: user.kycDocuments,
            submittedAt: user.kycSubmittedAt?.toISOString() || user.createdAt.toISOString(),
            reviewedAt: user.kycReviewedAt?.toISOString(),
            reviewedBy: user.kycReviewedBy,
            reviewNotes: user.kycReviewNotes,
        }));
        return {
            applications,
            total,
            page,
            limit,
        };
    }
    async getKycApplicationById(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                kycDocuments: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return {
            id: user.id,
            userId: user.id,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                otherNames: user.otherNames,
                phone: user.phone,
                accountType: user.accountType,
                title: user.title,
                maidenName: user.maidenName,
                mothersMaidenName: user.mothersMaidenName,
                maritalStatus: user.maritalStatus,
                dateOfBirth: user.dateOfBirth,
                placeOfBirth: user.placeOfBirth,
                nationality: user.nationality,
                residentialStatus: user.residentialStatus,
                countryOfOrigin: user.countryOfOrigin,
                countryOfResidence: user.countryOfResidence,
                residentPermitNumber: user.residentPermitNumber,
                permitIssueDate: user.permitIssueDate,
                permitExpiryDate: user.permitExpiryDate,
                occupation: user.occupation,
                profession: user.profession,
                address: user.address,
                city: user.city,
                postalCode: user.postalCode,
                gpsAddress: user.gpsAddress,
                mobileNumber1: user.mobileNumber1,
                mobileNumber2: user.mobileNumber2,
                workAddress: user.workAddress,
                workPhone: user.workPhone,
                emailAddress2: user.emailAddress2,
                emergencyContactName1: user.emergencyContactName1,
                emergencyContactRelation1: user.emergencyContactRelation1,
                emergencyContactPhone1: user.emergencyContactPhone1,
                emergencyContactEmail1: user.emergencyContactEmail1,
                emergencyContactName2: user.emergencyContactName2,
                emergencyContactRelation2: user.emergencyContactRelation2,
                emergencyContactPhone2: user.emergencyContactPhone2,
                emergencyContactEmail2: user.emergencyContactEmail2,
                ghanaCardNumber: user.ghanaCardNumber,
                tinNumber: user.tinNumber,
                employmentStatus: user.employmentStatus,
                employerName: user.employerName,
                yearsOfEmployment: user.yearsOfEmployment,
                totalMonthlyIncome: user.totalMonthlyIncome,
                sourceOfFunds: user.sourceOfFunds,
                investmentObjective: user.investmentObjective,
                riskTolerance: user.riskTolerance,
                investmentHorizon: user.investmentHorizon,
                investmentKnowledge: user.investmentKnowledge,
                bankName: user.bankName,
                bankBranch: user.bankBranch,
                bankAccountNumber: user.bankAccountNumber,
                bankSortCode: user.bankSortCode,
                isPoliticallyExposed: user.isPoliticallyExposed,
                politicalExposureDetails: user.politicalExposureDetails,
                isUSPerson: user.isUSPerson,
                taxResidency: user.taxResidency,
                foreignTaxId: user.foreignTaxId,
                csdAccountNumber: user.csdAccountNumber,
                csdAccountStatus: user.csdAccountStatus,
                csdRegistrationDate: user.csdRegistrationDate,
                csdApplicationDate: user.csdApplicationDate,
                csdApprovalDate: user.csdApprovalDate,
            },
            status: user.kycStatus,
            documents: user.kycDocuments,
            submittedAt: user.kycSubmittedAt?.toISOString() || user.createdAt.toISOString(),
            reviewedAt: user.kycReviewedAt?.toISOString(),
            reviewedBy: user.kycReviewedBy,
            reviewNotes: user.kycReviewNotes,
        };
    }
    async updateUserKyc(userId, updateDto, adminId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const updateData = { ...updateDto };
        if (updateDto.dateOfBirth) {
            updateData.dateOfBirth = new Date(updateDto.dateOfBirth);
        }
        if (updateDto.permitIssueDate) {
            updateData.permitIssueDate = new Date(updateDto.permitIssueDate);
        }
        if (updateDto.permitExpiryDate) {
            updateData.permitExpiryDate = new Date(updateDto.permitExpiryDate);
        }
        if (updateDto.csdRegistrationDate) {
            updateData.csdRegistrationDate = new Date(updateDto.csdRegistrationDate);
        }
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: updateData,
        });
        this.logger.log(`Admin ${adminId} updated KYC for user ${userId}`);
        return updatedUser;
    }
    async approveKyc(userId, adminId, notes) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                kycDocuments: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (!user.csdAccountNumber && user.csdAccountStatus !== 'PENDING_CREATION') {
            throw new common_1.BadRequestException('CSD account number is required or must be pending creation before KYC approval');
        }
        await this.prisma.kycDocument.updateMany({
            where: {
                userId,
                status: 'PENDING',
            },
            data: {
                status: 'VERIFIED',
                reviewedBy: adminId,
                reviewedAt: new Date(),
            },
        });
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                isKycVerified: true,
                kycStatus: 'APPROVED',
                kycApprovedAt: new Date(),
                kycReviewedAt: new Date(),
                kycReviewedBy: adminId,
                kycReviewNotes: notes || 'KYC approved by admin',
                status: 'ACTIVE',
            },
        });
        await this.notificationService.sendKycStatusNotification(userId, 'APPROVED', notes || 'Your KYC has been approved. You can now start trading.');
        this.logger.log(`Admin ${adminId} approved KYC for user ${userId}`);
        return this.getKycApplicationById(userId);
    }
    async rejectKyc(userId, adminId, notes) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (!notes || notes.trim().length === 0) {
            throw new common_1.BadRequestException('Rejection reason is required');
        }
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                isKycVerified: false,
                kycStatus: 'REJECTED',
                kycRejectedAt: new Date(),
                kycReviewedAt: new Date(),
                kycReviewedBy: adminId,
                kycReviewNotes: notes,
                kycRejectionReason: notes,
                status: 'REJECTED',
            },
        });
        await this.notificationService.sendKycStatusNotification(userId, 'REJECTED', notes);
        this.logger.log(`Admin ${adminId} rejected KYC for user ${userId}`);
        return this.getKycApplicationById(userId);
    }
    async requestMoreInfo(userId, adminId, notes) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (!notes || notes.trim().length === 0) {
            throw new common_1.BadRequestException('Please specify what information is needed');
        }
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                kycStatus: 'MORE_INFO_REQUIRED',
                kycReviewedAt: new Date(),
                kycReviewedBy: adminId,
                kycReviewNotes: notes,
            },
        });
        await this.notificationService.sendKycStatusNotification(userId, 'MORE_INFO_REQUIRED', notes);
        this.logger.log(`Admin ${adminId} requested more info from user ${userId}`);
        return this.getKycApplicationById(userId);
    }
    async createCsdAccount(userId, adminId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.csdAccountNumber) {
            throw new common_1.BadRequestException('User already has a CSD account number');
        }
        const csdAccountNumber = `CSD${Date.now()}${Math.floor(Math.random() * 1000)}`;
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                csdAccountNumber,
                csdAccountStatus: 'ACTIVE',
                csdApplicationDate: new Date(),
                csdRegistrationDate: new Date(),
                csdApprovalDate: new Date(),
            },
        });
        this.logger.log(`Admin ${adminId} created CSD account for user ${userId}: ${csdAccountNumber}`);
        await this.notificationService.sendKycStatusNotification(userId, 'APPROVED', `Your CSD account has been created: ${csdAccountNumber}`);
        return this.getKycApplicationById(userId);
    }
    async requestCsdAccountCreation(userId, adminId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.csdAccountNumber) {
            throw new common_1.BadRequestException('User already has a CSD account number');
        }
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                csdAccountStatus: 'PENDING_CREATION',
                csdApplicationDate: new Date(),
            },
        });
        this.logger.log(`Admin ${adminId} requested CSD account creation for user ${userId}`);
        return this.getKycApplicationById(userId);
    }
};
exports.AdminKycService = AdminKycService;
exports.AdminKycService = AdminKycService = AdminKycService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService])
], AdminKycService);
//# sourceMappingURL=admin-kyc.service.js.map