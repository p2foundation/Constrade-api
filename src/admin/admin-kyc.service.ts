import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserKycDto } from './dto/update-user-kyc.dto';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class AdminKycService {
  private readonly logger = new Logger(AdminKycService.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  /**
   * Get all KYC applications grouped by user
   */
  async getKycApplications(params?: {
    status?: string;
    accountType?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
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

    // Transform to application format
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

  /**
   * Get single KYC application by user ID
   */
  async getKycApplicationById(userId: string) {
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
      throw new NotFoundException('User not found');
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
        // Personal info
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
        // Contact
        address: user.address,
        city: user.city,
        postalCode: user.postalCode,
        gpsAddress: user.gpsAddress,
        mobileNumber1: user.mobileNumber1,
        mobileNumber2: user.mobileNumber2,
        workAddress: user.workAddress,
        workPhone: user.workPhone,
        emailAddress2: user.emailAddress2,
        // Emergency contacts
        emergencyContactName1: user.emergencyContactName1,
        emergencyContactRelation1: user.emergencyContactRelation1,
        emergencyContactPhone1: user.emergencyContactPhone1,
        emergencyContactEmail1: user.emergencyContactEmail1,
        emergencyContactName2: user.emergencyContactName2,
        emergencyContactRelation2: user.emergencyContactRelation2,
        emergencyContactPhone2: user.emergencyContactPhone2,
        emergencyContactEmail2: user.emergencyContactEmail2,
        // Verification
        ghanaCardNumber: user.ghanaCardNumber,
        tinNumber: user.tinNumber,
        // Employment
        employmentStatus: user.employmentStatus,
        employerName: user.employerName,
        yearsOfEmployment: user.yearsOfEmployment,
        totalMonthlyIncome: user.totalMonthlyIncome,
        sourceOfFunds: user.sourceOfFunds,
        // Investment profile
        investmentObjective: user.investmentObjective,
        riskTolerance: user.riskTolerance,
        investmentHorizon: user.investmentHorizon,
        investmentKnowledge: user.investmentKnowledge,
        // Bank
        bankName: user.bankName,
        bankBranch: user.bankBranch,
        bankAccountNumber: user.bankAccountNumber,
        bankSortCode: user.bankSortCode,
        // Additional
        isPoliticallyExposed: user.isPoliticallyExposed,
        politicalExposureDetails: user.politicalExposureDetails,
        isUSPerson: user.isUSPerson,
        taxResidency: user.taxResidency,
        foreignTaxId: user.foreignTaxId,
        // CSD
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

  /**
   * Update user KYC information (admin can edit/complete)
   */
  async updateUserKyc(userId: string, updateDto: UpdateUserKycDto, adminId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prepare update data
    const updateData: any = { ...updateDto };

    // Convert date strings to Date objects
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

  /**
   * Approve KYC application
   */
  async approveKyc(userId: string, adminId: string, notes?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        kycDocuments: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if CSD account is set or pending creation
    if (!user.csdAccountNumber && user.csdAccountStatus !== 'PENDING_CREATION') {
      throw new BadRequestException(
        'CSD account number is required or must be pending creation before KYC approval'
      );
    }

    // Mark all documents as verified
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

    // Update user KYC status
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

    // Send notification
    await this.notificationService.sendKycStatusNotification(
      userId,
      'APPROVED',
      notes || 'Your KYC has been approved. You can now start trading.'
    );

    this.logger.log(`Admin ${adminId} approved KYC for user ${userId}`);

    return this.getKycApplicationById(userId);
  }

  /**
   * Reject KYC application
   */
  async rejectKyc(userId: string, adminId: string, notes: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!notes || notes.trim().length === 0) {
      throw new BadRequestException('Rejection reason is required');
    }

    // Update user KYC status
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

    // Send notification
    await this.notificationService.sendKycStatusNotification(
      userId,
      'REJECTED',
      notes
    );

    this.logger.log(`Admin ${adminId} rejected KYC for user ${userId}`);

    return this.getKycApplicationById(userId);
  }

  /**
   * Request more information from user
   */
  async requestMoreInfo(userId: string, adminId: string, notes: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!notes || notes.trim().length === 0) {
      throw new BadRequestException('Please specify what information is needed');
    }

    // Update user KYC status
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        kycStatus: 'MORE_INFO_REQUIRED',
        kycReviewedAt: new Date(),
        kycReviewedBy: adminId,
        kycReviewNotes: notes,
      },
    });

    // Send notification
    await this.notificationService.sendKycStatusNotification(
      userId,
      'MORE_INFO_REQUIRED',
      notes
    );

    this.logger.log(`Admin ${adminId} requested more info from user ${userId}`);

    return this.getKycApplicationById(userId);
  }

  /**
   * Create/Request CSD account for user
   */
  async createCsdAccount(userId: string, adminId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.csdAccountNumber) {
      throw new BadRequestException('User already has a CSD account number');
    }

    // For demo: Generate a fake CSD account number
    // In production, this would call Ghana CSD API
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

    // Send notification
    await this.notificationService.sendKycStatusNotification(
      userId,
      'APPROVED',
      `Your CSD account has been created: ${csdAccountNumber}`
    );

    return this.getKycApplicationById(userId);
  }

  /**
   * Request CSD account creation (sets status to PENDING_CREATION)
   */
  async requestCsdAccountCreation(userId: string, adminId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.csdAccountNumber) {
      throw new BadRequestException('User already has a CSD account number');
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
}
