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

@Controller('kyc')
@UseGuards(JwtAuthGuard)
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post('upload')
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
  getUserDocuments(@GetCurrentUserId() userId: string) {
    return this.kycService.getUserDocuments(userId);
  }

  @Get('document/:id')
  getDocument(
    @Param('id') id: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.kycService.getDocumentById(id, userId);
  }

  @Post('document/:id/reupload')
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
  @HttpCode(HttpStatus.OK)
  deleteDocument(@Param('id') id: string, @GetCurrentUserId() userId: string) {
    return this.kycService.deleteUserDocument(id, userId);
  }

  @Get('required-documents')
  getRequiredDocuments(@Query('role') role: string = 'USER') {
    return this.kycService.getRequiredDocumentsList(role);
  }

  @Get('validate/ghana-card/:cardNumber')
  validateGhanaCard(@Param('cardNumber') cardNumber: string) {
    const isValid = this.kycService.validateGhanaCardNumber(cardNumber);
    return { isValid, cardNumber };
  }

  @Get('validate/tin/:tinNumber')
  validateTin(@Param('tinNumber') tinNumber: string) {
    const isValid = this.kycService.validateTinNumber(tinNumber);
    return { isValid, tinNumber };
  }

  @Post('submit')
  @HttpCode(HttpStatus.OK)
  async submitKyc(
    @GetCurrentUserId() userId: string,
    @Body() submitKycDto: SubmitKycDto,
  ) {
    return this.kycService.submitKyc(userId, submitKycDto);
  }

  // Admin endpoints
  @Get('admin/pending')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.COMPLIANCE_OFFICER)
  getPendingApplications() {
    return this.kycService.getPendingKycApplications();
  }

  @Get('admin/statistics')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.COMPLIANCE_OFFICER)
  getStatistics() {
    return this.kycService.getKycStatistics();
  }

  @Get('admin/document/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.COMPLIANCE_OFFICER)
  getDocumentForReview(@Param('id') id: string) {
    return this.kycService.getDocumentById(id, undefined, true);
  }

  @Patch('admin/document/:id/status')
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
