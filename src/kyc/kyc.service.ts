import { Injectable, NotFoundException, BadRequestException, Logger, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateKycDocumentDto } from './dto/create-kyc-document.dto';
import { UpdateKycStatusDto } from './dto/update-kyc-status.dto';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { NotificationService } from '../notification/notification.service';
import { AuditService, AuditAction } from '../common/services/audit.service';

@Injectable()
export class KycService {
  private readonly logger = new Logger(KycService.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private auditService: AuditService,
  ) {}

  async uploadDocument(userId: string, createKycDocumentDto: CreateKycDocumentDto) {
    const { documentType, documentUrl } = createKycDocumentDto;

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if document type already exists for user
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
      throw new BadRequestException(`Document of type ${documentType} already exists`);
    }

    const document = await this.prisma.kycDocument.create({
      data: {
        userId,
        documentType,
        documentUrl,
        status: 'PENDING',
      },
    });

    // Check if all required documents are uploaded
    await this.checkKycCompletion(userId);

    this.logger.log(`User ${userId} uploaded KYC document: ${documentType}`);
    return document;
  }

  async getUserDocuments(userId: string) {
    return this.prisma.kycDocument.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getUserKycData(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        // Personal Information
        title: true,
        firstName: true,
        lastName: true,
        maritalStatus: true,
        dateOfBirth: true,
        placeOfBirth: true,
        nationality: true,
        residentialStatus: true,
        mothersMaidenName: true,
        
        // Contact Information
        phone: true,
        email: true,
        address: true,
        city: true,
        postalCode: true,
        
        // Identification
        ghanaCardNumber: true,
        
        // Tax Information
        tinNumber: true,
        
        // Employment Information
        occupation: true,
        employerName: true,
        employmentStatus: true,
        jobTitle: true,
        
        // Financial Information
        totalMonthlyIncome: true,
        sourceOfFunds: true,
        investmentObjective: true,
        riskTolerance: true,
        
        // Bank Information
        bankName: true,
        bankAccountNumber: true,
        bankBranch: true,
        
        // CSD Account
        csdAccountNumber: true,
        
        // KYC Status
        kycStatus: true,
        kycSubmittedAt: true,
        isKycVerified: true,
        
        // Documents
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
      throw new NotFoundException('User not found');
    }

    // Format the response to match frontend expectations
    return {
      ...user,
      dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString().split('T')[0] : null,
      kycSubmittedAt: user.kycSubmittedAt ? user.kycSubmittedAt.toISOString() : null,
      annualIncome: user.totalMonthlyIncome, // Map to expected field name
      accountName: '', // Not available in User model
      accountType: '', // Not available in User model
      region: '', // Not available in User model
      passportNumber: '', // Not available in User model
      employerAddress: '', // Not available in User model
      employmentSector: '', // Not available in User model
      csdAccountType: 'INDIVIDUAL', // Default value
      nomineeName: '', // Not available in User model
      nomineeRelationship: '', // Not available in User model
      beneficiaryDeclaration: false, // Not available in User model
    };
  }

  async getDocumentById(documentId: string, userId?: string, isAdmin: boolean = false) {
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
      throw new NotFoundException('Document not found');
    }

    // Check permissions
    if (!isAdmin && document.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return document;
  }

  async updateDocumentStatus(
    documentId: string,
    updateKycStatusDto: UpdateKycStatusDto,
    reviewerId: string,
  ) {
    const { status, rejectionReason } = updateKycStatusDto;

    const document = await this.prisma.kycDocument.findUnique({
      where: { id: documentId },
      include: {
        user: true,
      },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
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

    // Check if user's KYC status should be updated
    await this.updateUserKycStatus(document.userId);

    // Send notification to user
    await this.notificationService.sendKycStatusNotification(
      document.userId,
      status,
      rejectionReason,
    );

    this.logger.log(
      `Document ${documentId} status updated to ${status} by reviewer ${reviewerId}`,
    );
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
    const [
      totalPending,
      totalVerified,
      totalRejected,
      totalUnderReview,
    ] = await Promise.all([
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

  async deleteUserDocument(documentId: string, userId: string) {
    const document = await this.prisma.kycDocument.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (document.status === 'VERIFIED') {
      throw new BadRequestException('Cannot delete verified documents');
    }

    await this.prisma.kycDocument.delete({
      where: { id: documentId },
    });

    // Update user KYC status
    await this.updateUserKycStatus(userId);

    this.logger.log(`User ${userId} deleted document ${documentId}`);
    return { message: 'Document deleted successfully' };
  }

  async reuploadDocument(documentId: string, userId: string, documentUrl: string) {
    const document = await this.prisma.kycDocument.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (document.status === 'VERIFIED') {
      throw new BadRequestException('Cannot re-upload verified documents');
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

    // Update user KYC status
    await this.updateUserKycStatus(userId);

    this.logger.log(`User ${userId} re-uploaded document ${documentId}`);
    return updatedDocument;
  }

  private async checkKycCompletion(userId: string) {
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

    if (!user) return;

    // Required documents for individual investors
    const requiredDocuments = [
      'GHANA_CARD_FRONT',
      'GHANA_CARD_BACK',
      'PROOF_OF_ADDRESS',
      'PASSPORT_PHOTO',
    ];

    const uploadedDocuments = user.kycDocuments.map(doc => doc.documentType);
    const hasAllDocuments = requiredDocuments.every(doc => uploadedDocuments.includes(doc));

    if (hasAllDocuments && !user.isKycVerified) {
      // Send notification that KYC is ready for review
      await this.notificationService.sendKycStatusNotification(
        userId,
        'UNDER_REVIEW',
        'Your KYC documents are ready for review',
      );
    }
  }

  private async updateUserKycStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        kycDocuments: true,
      },
    });

    if (!user) return;

    // Required documents for individual investors
    const requiredDocuments = [
      'GHANA_CARD_FRONT',
      'GHANA_CARD_BACK',
      'PROOF_OF_ADDRESS',
      'PASSPORT_PHOTO',
    ];

    const verifiedDocuments = user.kycDocuments.filter(
      doc => doc.status === 'VERIFIED' && requiredDocuments.includes(doc.documentType),
    );

    const rejectedDocuments = user.kycDocuments.filter(
      doc => doc.status === 'REJECTED' && requiredDocuments.includes(doc.documentType),
    );

    const isFullyVerified = verifiedDocuments.length === requiredDocuments.length;
    const hasRejections = rejectedDocuments.length > 0;

    let newKycStatus = user.isKycVerified;

    if (isFullyVerified && !user.isKycVerified) {
      newKycStatus = true;
    } else if (hasRejections && user.isKycVerified) {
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

  async getRequiredDocumentsList(userRole: string = 'USER') {
    // Different requirements based on user role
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

  async validateGhanaCardNumber(cardNumber: string) {
    // Basic Ghana Card number validation
    const ghanaCardRegex = /^GHA-\d{9}-\d{1}$/;
    return ghanaCardRegex.test(cardNumber);
  }

  async validateTinNumber(tinNumber: string) {
    // Basic TIN validation (Ghana TIN format)
    const tinRegex = /^[P|C]\d{8}[A-Z0-9]$/;
    return tinRegex.test(tinNumber);
  }

  /**
   * Submit complete KYC application
   * Saves all KYC data to user profile and sets status to PENDING
   */
  async submitKyc(userId: string, submitKycDto: SubmitKycDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kycDocuments: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if KYC is already submitted
    if (user.kycStatus === 'APPROVED' || user.kycStatus === 'UNDER_REVIEW') {
      throw new BadRequestException('KYC application has already been submitted and is under review');
    }

    // Prepare update data
    const updateData: any = {
      // Personal Information
      title: submitKycDto.title,
      firstName: submitKycDto.firstName,
      lastName: submitKycDto.lastName,
      maritalStatus: submitKycDto.maritalStatus,
      dateOfBirth: submitKycDto.dateOfBirth ? new Date(submitKycDto.dateOfBirth) : undefined,
      placeOfBirth: submitKycDto.placeOfBirth,
      nationality: submitKycDto.nationality || 'Ghanaian',
      residentialStatus: submitKycDto.residentialStatus,
      mothersMaidenName: submitKycDto.mothersMaidenName,

      // Contact Information
      phone: submitKycDto.phone || user.phone,
      address: submitKycDto.address,
      city: submitKycDto.city,
      postalCode: submitKycDto.postalCode,

      // Identification
      ghanaCardNumber: submitKycDto.ghanaCardNumber,
      passportNumber: submitKycDto.passportNumber,

      // Tax Information
      tinNumber: submitKycDto.tinNumber,

      // Employment Information
      occupation: submitKycDto.occupation,
      employerName: submitKycDto.employerName,
      employmentStatus: submitKycDto.employmentStatus,
      jobTitle: submitKycDto.jobTitle,

      // Financial Information
      sourceOfFunds: submitKycDto.sourceOfFunds,
      investmentObjective: submitKycDto.investmentObjective,
      riskTolerance: submitKycDto.riskTolerance,
      totalMonthlyIncome: submitKycDto.annualIncome,

      // Bank Information
      bankName: submitKycDto.bankName,
      bankAccountNumber: submitKycDto.accountNumber,
      bankBranch: submitKycDto.bankBranch,

      // CSD Account
      csdAccountNumber: submitKycDto.csdAccountNumber,

      // KYC Status
      kycStatus: 'PENDING',
      kycSubmittedAt: new Date(),
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    // Update user profile with KYC data
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    // Handle document uploads if provided
    if (submitKycDto.documents && submitKycDto.documents.length > 0) {
      for (const doc of submitKycDto.documents) {
        // Check if document already exists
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
        } else {
          // Update existing document if status is REJECTED or PENDING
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

    // Check KYC completion
    await this.checkKycCompletion(userId);

    // Send notification
    await this.notificationService.sendKycStatusNotification(
      userId,
      'PENDING',
      'Your KYC application has been submitted and is pending review',
    );

    // Audit log
    await this.auditService.log({
      userId,
      action: AuditAction.KYC_SUBMIT,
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
}
