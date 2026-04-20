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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminKycService } from './admin-kyc.service';
import { UpdateUserKycDto } from './dto/update-user-kyc.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';

@ApiTags('Admin KYC')
@ApiBearerAuth()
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
  @ApiOperation({ summary: 'Get all KYC applications', description: 'Get all KYC applications with optional filters' })
  @ApiResponse({ status: 200, description: 'List of KYC applications' })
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
  @ApiOperation({ summary: 'Get pending KYC applications', description: 'Get KYC applications awaiting review' })
  @ApiResponse({ status: 200, description: 'List of pending KYC applications' })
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
  @ApiOperation({ summary: 'Get KYC application by user ID', description: 'Get detailed KYC application for a specific user' })
  @ApiResponse({ status: 200, description: 'KYC application details' })
  async getById(@Param('userId') userId: string) {
    return this.adminKycService.getKycApplicationById(userId);
  }

  /**
   * Update user KYC information
   * PATCH /api/v1/admin/kyc/:userId
   */
  @Patch(':userId')
  @ApiOperation({ summary: 'Update user KYC information', description: 'Update KYC data for a specific user' })
  @ApiResponse({ status: 200, description: 'KYC information updated' })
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
  @ApiOperation({ summary: 'Approve KYC', description: 'Approve a user KYC application' })
  @ApiResponse({ status: 200, description: 'KYC approved' })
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
  @ApiOperation({ summary: 'Reject KYC', description: 'Reject a user KYC application with notes' })
  @ApiResponse({ status: 200, description: 'KYC rejected' })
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
  @ApiOperation({ summary: 'Request more information', description: 'Request additional information from the user for KYC' })
  @ApiResponse({ status: 200, description: 'Information request sent' })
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
  @ApiOperation({ summary: 'Create CSD account', description: 'Create a CSD account for an approved user' })
  @ApiResponse({ status: 200, description: 'CSD account created' })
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
  @ApiOperation({ summary: 'Request CSD account creation', description: 'Request CSD account creation (sets status to PENDING_CREATION)' })
  @ApiResponse({ status: 200, description: 'CSD creation requested' })
  @HttpCode(HttpStatus.OK)
  async requestCsdCreation(
    @Param('userId') userId: string,
    @GetCurrentUserId() adminId: string,
  ) {
    return this.adminKycService.requestCsdAccountCreation(userId, adminId);
  }
}
