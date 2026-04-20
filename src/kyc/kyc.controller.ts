import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { KycService } from './kyc.service';
import { CreateKycDocumentDto } from './dto/create-kyc-document.dto';
import { UpdateKycStatusDto } from './dto/update-kyc-status.dto';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';

@ApiTags('KYC')
@ApiBearerAuth()
@Controller('kyc')
@UseGuards(JwtAuthGuard)
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload KYC document', description: 'Upload a KYC verification document (Ghana Card, passport, TIN certificate, etc.)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Document uploaded successfully' })
  @UseInterceptors(FileInterceptor('document'))
  uploadDocument(
    @Body() createKycDocumentDto: CreateKycDocumentDto,
    @GetCurrentUserId() userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    // In a real implementation, you would upload the file to cloud storage
    // and get the URL. For now, we'll simulate this.
    const documentUrl = file ? `/uploads/${file.filename}` : createKycDocumentDto.documentUrl;
    return this.kycService.uploadDocument(userId, {
      ...createKycDocumentDto,
      documentUrl,
    });
  }

  @Get('documents')
  @ApiOperation({ summary: 'Get user KYC documents', description: 'Retrieve all KYC documents for the authenticated user' })
  @ApiResponse({ status: 200, description: 'List of user KYC documents' })
  getUserDocuments(@GetCurrentUserId() userId: string) {
    return this.kycService.getUserDocuments(userId);
  }

  @Get('data')
  @ApiOperation({ summary: 'Get user KYC data', description: 'Retrieve existing KYC data for the authenticated user' })
  @ApiResponse({ status: 200, description: 'User KYC data' })
  async getKycData(@GetCurrentUserId() userId: string) {
    return this.kycService.getUserKycData(userId);
  }

  @Get('document/:id')
  @ApiOperation({ summary: 'Get KYC document by ID', description: 'Retrieve a specific KYC document by its ID' })
  @ApiResponse({ status: 200, description: 'KYC document details' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  getDocument(
    @Param('id') id: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.kycService.getDocumentById(id, userId);
  }

  @Post('document/:id/reupload')
  @ApiOperation({ summary: 'Re-upload KYC document', description: 'Re-upload a previously rejected KYC document' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Document re-uploaded successfully' })
  @UseInterceptors(FileInterceptor('document'))
  @HttpCode(HttpStatus.OK)
  reuploadDocument(
    @Param('id') id: string,
    @GetCurrentUserId() userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const documentUrl = file ? `/uploads/${file.filename}` : '';
    return this.kycService.reuploadDocument(id, userId, documentUrl);
  }

  @Delete('document/:id')
  @ApiOperation({ summary: 'Delete KYC document', description: 'Delete a KYC document that has not been verified' })
  @ApiResponse({ status: 200, description: 'Document deleted successfully' })
  @HttpCode(HttpStatus.OK)
  deleteDocument(@Param('id') id: string, @GetCurrentUserId() userId: string) {
    return this.kycService.deleteUserDocument(id, userId);
  }

  @Get('required-documents')
  @ApiOperation({ summary: 'Get required documents list', description: 'Get the list of required KYC documents based on user role' })
  @ApiResponse({ status: 200, description: 'List of required document types' })
  getRequiredDocuments(@Query('role') role: string = 'USER') {
    return this.kycService.getRequiredDocumentsList(role);
  }

  @Get('validate/ghana-card/:cardNumber')
  @ApiOperation({ summary: 'Validate Ghana Card number', description: 'Validate the format of a Ghana Card number' })
  @ApiResponse({ status: 200, description: 'Validation result' })
  validateGhanaCard(@Param('cardNumber') cardNumber: string) {
    const isValid = this.kycService.validateGhanaCardNumber(cardNumber);
    return { isValid, cardNumber };
  }

  @Get('validate/tin/:tinNumber')
  @ApiOperation({ summary: 'Validate TIN number', description: 'Validate the format of a Tax Identification Number' })
  @ApiResponse({ status: 200, description: 'Validation result' })
  validateTin(@Param('tinNumber') tinNumber: string) {
    const isValid = this.kycService.validateTinNumber(tinNumber);
    return { isValid, tinNumber };
  }

  @Post('submit')
  @ApiOperation({ summary: 'Submit KYC application', description: 'Submit complete KYC application with personal information and documents for verification' })
  @ApiResponse({ status: 200, description: 'KYC application submitted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid KYC data' })
  @HttpCode(HttpStatus.OK)
  async submitKyc(
    @GetCurrentUserId() userId: string,
    @Body() submitKycDto: SubmitKycDto,
  ) {
    return this.kycService.submitKyc(userId, submitKycDto);
  }

  // Admin endpoints
  @Get('admin/pending')
  @ApiOperation({ summary: 'Get pending KYC applications (Admin)', description: 'Retrieve all pending KYC applications awaiting review' })
  @ApiResponse({ status: 200, description: 'List of pending KYC applications' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.COMPLIANCE_OFFICER)
  getPendingApplications() {
    return this.kycService.getPendingKycApplications();
  }

  @Get('admin/statistics')
  @ApiOperation({ summary: 'Get KYC statistics (Admin)', description: 'Get KYC verification statistics and metrics' })
  @ApiResponse({ status: 200, description: 'KYC statistics' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.COMPLIANCE_OFFICER)
  getStatistics() {
    return this.kycService.getKycStatistics();
  }

  @Get('admin/document/:id')
  @ApiOperation({ summary: 'Get document for review (Admin)', description: 'Retrieve a KYC document for admin review' })
  @ApiResponse({ status: 200, description: 'KYC document details for review' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.COMPLIANCE_OFFICER)
  getDocumentForReview(@Param('id') id: string) {
    return this.kycService.getDocumentById(id, undefined, true);
  }

  @Patch('admin/document/:id/status')
  @ApiOperation({ summary: 'Update document status (Admin)', description: 'Approve or reject a KYC document' })
  @ApiResponse({ status: 200, description: 'Document status updated' })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.COMPLIANCE_OFFICER)
  updateDocumentStatus(
    @Param('id') id: string,
    @Body() updateKycStatusDto: UpdateKycStatusDto,
    @GetCurrentUserId() reviewerId: string,
  ) {
    return this.kycService.updateDocumentStatus(id, updateKycStatusDto, reviewerId);
  }
}
