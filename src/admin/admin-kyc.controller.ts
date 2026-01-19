import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AdminKycService } from './admin-kyc.service';
import { UpdateUserKycDto } from './dto/update-user-kyc.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';

@Controller('admin/kyc')
@UseGuards(JwtAuthGuard, RolesGuard, IpWhitelistGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.COMPLIANCE_OFFICER)
export class AdminKycController {
  constructor(private readonly adminKycService: AdminKycService) {}

  /**
   * Get all KYC applications
   * GET /api/v1/admin/kyc
   */
  @Get()
  async getAll(
    @Query('status') status?: string,
    @Query('accountType') accountType?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminKycService.getKycApplications({
      status,
      accountType,
      from,
      to,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    });
  }

  /**
   * Get pending KYC applications
   * GET /api/v1/admin/kyc/pending
   */
  @Get('pending')
  async getPending(
    @Query('accountType') accountType?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminKycService.getKycApplications({
      status: 'PENDING',
      accountType,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    });
  }

  /**
   * Get single KYC application
   * GET /api/v1/admin/kyc/:userId
   */
  @Get(':userId')
  async getById(@Param('userId') userId: string) {
    return this.adminKycService.getKycApplicationById(userId);
  }

  /**
   * Update user KYC information
   * PATCH /api/v1/admin/kyc/:userId
   */
  @Patch(':userId')
  async update(
    @Param('userId') userId: string,
    @Body() updateDto: UpdateUserKycDto,
    @GetCurrentUserId() adminId: string,
  ) {
    return this.adminKycService.updateUserKyc(userId, updateDto, adminId);
  }

  /**
   * Approve KYC
   * POST /api/v1/admin/kyc/:userId/approve
   */
  @Post(':userId/approve')
  @HttpCode(HttpStatus.OK)
  async approve(
    @Param('userId') userId: string,
    @Body('notes') notes: string,
    @GetCurrentUserId() adminId: string,
  ) {
    return this.adminKycService.approveKyc(userId, adminId, notes);
  }

  /**
   * Reject KYC
   * POST /api/v1/admin/kyc/:userId/reject
   */
  @Post(':userId/reject')
  @HttpCode(HttpStatus.OK)
  async reject(
    @Param('userId') userId: string,
    @Body('notes') notes: string,
    @GetCurrentUserId() adminId: string,
  ) {
    return this.adminKycService.rejectKyc(userId, adminId, notes);
  }

  /**
   * Request more information
   * POST /api/v1/admin/kyc/:userId/request-info
   */
  @Post(':userId/request-info')
  @HttpCode(HttpStatus.OK)
  async requestInfo(
    @Param('userId') userId: string,
    @Body('notes') notes: string,
    @GetCurrentUserId() adminId: string,
  ) {
    return this.adminKycService.requestMoreInfo(userId, adminId, notes);
  }

  /**
   * Create CSD account for user (demo: generates fake CSD number)
   * POST /api/v1/admin/kyc/:userId/create-csd-account
   */
  @Post(':userId/create-csd-account')
  @HttpCode(HttpStatus.OK)
  async createCsdAccount(
    @Param('userId') userId: string,
    @GetCurrentUserId() adminId: string,
  ) {
    return this.adminKycService.createCsdAccount(userId, adminId);
  }

  /**
   * Request CSD account creation (sets status to PENDING_CREATION)
   * POST /api/v1/admin/kyc/:userId/request-csd-creation
   */
  @Post(':userId/request-csd-creation')
  @HttpCode(HttpStatus.OK)
  async requestCsdCreation(
    @Param('userId') userId: string,
    @GetCurrentUserId() adminId: string,
  ) {
    return this.adminKycService.requestCsdAccountCreation(userId, adminId);
  }
}
