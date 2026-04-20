import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Query,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  Res,
  Header,
  Inject,
  forwardRef,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { BogComplianceService } from '../bog/bog-compliance.service';
import { CsdFileService } from './csd-file.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';

@ApiTags('Admin')
@UseGuards(JwtAuthGuard, RolesGuard, IpWhitelistGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
@ApiBearerAuth('JWT-auth')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    @Inject(forwardRef(() => BogComplianceService))
    private readonly bogComplianceService: BogComplianceService,
    private readonly csdFileService: CsdFileService,
  ) {}

  // ==================== DASHBOARD ====================

  @Get('dashboard/overview')
  @ApiOperation({ summary: 'Get dashboard overview', description: 'Get admin dashboard statistics and overview data' })
  getDashboardOverview() {
    return this.adminService.getDashboardOverview();
  }

  // ==================== USER MANAGEMENT ====================

  @Get('users/stats')
  @ApiOperation({ summary: 'Get user statistics', description: 'Get user registration and status statistics' })
  getUserStats() {
    return this.adminService.getUserStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'List users', description: 'Get paginated list of all users with optional filters' })
  getUsers(@Query() query: any) {
    return this.adminService.getUsers(query);
  }

  // CSD Account Management endpoints (must come before :id route)
  @Get('users/csd')
  @ApiOperation({ summary: 'Get CSD accounts', description: 'Get all CSD (Central Securities Depository) accounts' })
  getCsdAccounts(@Query() query: any) {
    return this.adminService.getCsdAccounts(query);
  }

  @Get('users/csd/stats')
  @ApiOperation({ summary: 'Get CSD statistics', description: 'Get CSD account statistics' })
  getCsdStats() {
    return this.adminService.getCsdStats();
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Get user by ID', description: 'Get detailed user information by ID' })
  getUserById(@Param('id') userId: string) {
    return this.adminService.getUserById(userId);
  }

  @Put('users/:id/status')
  @ApiOperation({ summary: 'Update user status', description: 'Update user account status (activate, suspend, reject)' })
  updateUserStatus(
    @Param('id') userId: string,
    @Body() updateUserStatusDto: any,
  ) {
    return this.adminService.updateUserStatus(userId, updateUserStatusDto);
  }

  @Put('users/:id/role')
  @ApiOperation({ summary: 'Update user role', description: 'Change user role (USER, ADMIN, SUPER_ADMIN, PRIMARY_DEALER)' })
  updateUserRole(
    @Param('id') userId: string,
    @Body('role') role: string,
    @Body('updatedBy') updatedBy: string,
  ) {
    return this.adminService.updateUserRole(userId, role as any, updatedBy);
  }

  @Put('users/:id')
  @ApiOperation({ summary: 'Update user', description: 'Update user profile information' })
  updateUser(
    @Param('id') userId: string,
    @Body() updateData: any,
    @Body('updatedBy') updatedBy: string,
  ) {
    return this.adminService.updateUser(userId, updateData, updatedBy);
  }

  @Post('users/:id/activate')
  @ApiOperation({ summary: 'Activate user', description: 'Activate a pending or suspended user account' })
  @HttpCode(HttpStatus.OK)
  activateUser(
    @Param('id') userId: string,
    @Body('activatedBy') activatedBy: string,
  ) {
    return this.adminService.activateUser(userId, activatedBy);
  }

  @Post('users/:id/suspend')
  @ApiOperation({ summary: 'Suspend user', description: 'Suspend a user account with a reason' })
  @HttpCode(HttpStatus.OK)
  suspendUser(
    @Param('id') userId: string,
    @Body('reason') reason: string,
    @Body('suspendedBy') suspendedBy: string,
  ) {
    return this.adminService.suspendUser(userId, reason, suspendedBy);
  }

  @Post('users/:id/deactivate')
  @ApiOperation({ summary: 'Deactivate user', description: 'Deactivate a user account with a reason' })
  @HttpCode(HttpStatus.OK)
  deactivateUser(
    @Param('id') userId: string,
    @Body('reason') reason: string,
    @Body('deactivatedBy') deactivatedBy: string,
  ) {
    return this.adminService.deactivateUser(userId, reason, deactivatedBy);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete user', description: 'Permanently delete a user account' })
  deleteUser(
    @Param('id') userId: string,
    @Body('deletedBy') deletedBy: string,
  ) {
    return this.adminService.deleteUser(userId, deletedBy);
  }

  // ==================== SYSTEM SETTINGS ====================

  @Get('system/settings')
  @ApiOperation({ summary: 'Get system settings', description: 'Get all system configuration settings' })
  getSystemSettings() {
    return this.adminService.getSystemSettings();
  }

  @Put('system/settings')
  @ApiOperation({ summary: 'Update system settings', description: 'Update system configuration settings' })
  updateSystemSettings(@Body() settings: any) {
    return this.adminService.updateSystemSettings(settings);
  }

  // ==================== AUCTION MANAGEMENT ====================

  @Get('auctions')
  @ApiOperation({ summary: 'List auctions', description: 'Get paginated list of all auctions' })
  getAuctions(@Query() query: any) {
    return this.adminService.getAuctions(query);
  }

  @Get('auctions/:id')
  @ApiOperation({ summary: 'Get auction by ID', description: 'Get detailed auction information' })
  getAuctionById(@Param('id') auctionId: string) {
    return this.adminService.getAuctionById(auctionId);
  }

  @Post('auctions')
  @ApiOperation({ summary: 'Create auction', description: 'Create a new treasury securities auction' })
  @HttpCode(HttpStatus.CREATED)
  createAuction(
    @Body() auctionData: any,
    @GetCurrentUserId() createdBy: string,
  ) {
    return this.adminService.createAuction(auctionData, createdBy);
  }

  @Put('auctions/:id')
  @ApiOperation({ summary: 'Update auction', description: 'Update auction details' })
  updateAuction(
    @Param('id') auctionId: string,
    @Body() updateData: any,
    @GetCurrentUserId() updatedBy: string,
  ) {
    return this.adminService.updateAuction(auctionId, updateData, updatedBy);
  }

  @Post('auctions/:id/open')
  @ApiOperation({ summary: 'Open auction for bidding', description: 'Open an auction to accept bids' })
  @HttpCode(HttpStatus.OK)
  openAuction(
    @Param('id') auctionId: string,
    @GetCurrentUserId() openedBy: string,
  ) {
    return this.adminService.openAuction(auctionId, openedBy);
  }

  @Post('auctions/:id/close')
  @ApiOperation({ summary: 'Close auction', description: 'Close an auction and stop accepting bids' })
  @HttpCode(HttpStatus.OK)
  closeAuction(
    @Param('id') auctionId: string,
    @GetCurrentUserId() closedBy: string,
  ) {
    return this.adminService.closeAuction(auctionId, closedBy);
  }

  @Post('auctions/:id/results')
  @ApiOperation({ summary: 'Process auction results', description: 'Process and publish auction results and allocations' })
  @HttpCode(HttpStatus.OK)
  processAuctionResults(
    @Param('id') auctionId: string,
    @Body() results: any,
    @GetCurrentUserId() processedBy: string,
  ) {
    return this.adminService.processAuctionResults(auctionId, results, processedBy);
  }

  @Get('auctions/:id/bids')
  @ApiOperation({ summary: 'Get auction bids', description: 'Get all bids for a specific auction' })
  getAuctionBids(@Param('id') auctionId: string) {
    return this.adminService.getAuctionBids(auctionId);
  }

  // ==================== PD SUBMISSION MANAGEMENT ====================

  @Get('pd-submissions')
  @ApiOperation({ summary: 'List PD submissions', description: 'Get all Primary Dealer omnibus submissions' })
  getPdSubmissions(@Query() query: any) {
    return this.adminService.getPdSubmissions(query);
  }

  @Get('pd-submissions/:id')
  @ApiOperation({ summary: 'Get PD submission by ID', description: 'Get detailed PD submission information' })
  getPdSubmissionById(@Param('id') id: string) {
    return this.adminService.getPdSubmissionById(id);
  }

  @Post('pd-submissions/aggregate')
  @ApiOperation({ summary: 'Aggregate PD submission', description: 'Create an omnibus PD submission from auction bids' })
  @HttpCode(HttpStatus.CREATED)
  createPdSubmissionFromAuction(
    @Body('auctionId') auctionId: string,
    @Body('createdBy') createdBy: string,
  ) {
    return this.adminService.createPdSubmissionFromAuction(auctionId, createdBy);
  }

  @Post('pd-submissions/:id/submit')
  @ApiOperation({ summary: 'Submit PD submission to BoG', description: 'Submit the PD omnibus submission to Bank of Ghana' })
  @HttpCode(HttpStatus.OK)
  submitPdSubmissionToBog(
    @Param('id') id: string,
    @Body('submittedBy') submittedBy: string,
  ) {
    return this.adminService.submitPdSubmissionToBog(id, submittedBy);
  }

  // ==================== REPORTS ====================

  @Get('reports/:type')
  @ApiOperation({ summary: 'Get reports', description: 'Get reports by type (transactions, compliance, user-activity, etc.)' })
  getReports(
    @Param('type') type: string,
    @Query() params: any,
  ) {
    return this.adminService.getReports(type, params);
  }

  @Get('reports/:type/export')
  @ApiOperation({ summary: 'Export report', description: 'Export a report as Excel file' })
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  async exportReport(
    @Param('type') type: string,
    @Query() params: any,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.adminService.exportReport(type, params);
    res.set({
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    res.send(buffer);
  }

  // ==================== SETTLEMENT MANAGEMENT ====================

  @Get('settlements/batches')
  @ApiOperation({ summary: 'Get settlement batches', description: 'Get all settlement batches' })
  async getSettlementBatches(@Query() query: any) {
    return this.adminService.getSettlementBatches(query);
  }

  @Get('settlements/batches/:id')
  @ApiOperation({ summary: 'Get settlement batch', description: 'Get a specific settlement batch by ID' })
  async getSettlementBatch(@Param('id') id: string) {
    return this.adminService.getSettlementBatch(id);
  }

  @Get('settlements/batches/:id/instructions')
  @ApiOperation({ summary: 'Get settlement instructions', description: 'Get settlement instructions for a batch' })
  async getSettlementInstructions(@Param('id') batchId: string) {
    return this.adminService.getSettlementInstructions(batchId);
  }

  @Post('settlements/batches')
  @ApiOperation({ summary: 'Create settlement batch', description: 'Create a new settlement batch' })
  @HttpCode(HttpStatus.CREATED)
  async createSettlementBatch(@Body() data: any) {
    return this.adminService.createSettlementBatch(data);
  }

  @Post('settlements/generate')
  @ApiOperation({ summary: 'Generate settlement instructions', description: 'Generate CSD settlement instructions from auction results' })
  @HttpCode(HttpStatus.CREATED)
  async generateSettlementInstructions(@Body() data: any) {
    return this.bogComplianceService.generateSettlementInstructions(data);
  }

  @Post('settlements/batches/:id/generate-file')
  @ApiOperation({ summary: 'Generate CSD file', description: 'Generate a CSD-compatible settlement file' })
  @HttpCode(HttpStatus.OK)
  async generateCsdFile(@Param('id') batchId: string) {
    const csvBuffer = await this.csdFileService.generateCsdFile(batchId);
    return {
      success: true,
      batchId,
      fileSize: csvBuffer.length,
      message: 'CSD file generated successfully',
    };
  }

  @Get('settlements/batches/:id/download')
  @ApiOperation({ summary: 'Download CSD file', description: 'Download the generated CSD settlement file as CSV' })
  async downloadCsdFile(@Param('id') batchId: string, @Res() res: Response) {
    const csvBuffer = await this.csdFileService.generateCsdFile(batchId);
    const filename = `CSD_SETTLEMENT_${batchId}_${new Date().toISOString().split('T')[0]}.csv`;
    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${filename}"`,
    });
    res.send(csvBuffer);
  }

  @Post('settlements/batches/:id/upload')
  @ApiOperation({ summary: 'Upload to CSD', description: 'Upload settlement batch to CSD system' })
  @HttpCode(HttpStatus.OK)
  async uploadToCsd(@Param('id') batchId: string) {
    return this.adminService.uploadSettlementBatchToCsd(batchId);
  }

  @Post('settlements/batches/:id/confirm')
  @ApiOperation({ summary: 'Confirm settlement', description: 'Confirm a settlement batch has been processed' })
  @HttpCode(HttpStatus.OK)
  async confirmSettlement(@Param('id') batchId: string) {
    return this.adminService.confirmSettlementBatch(batchId);
  }

  @Get('settlements/pending')
  @ApiOperation({ summary: 'Get pending settlements', description: 'Get all pending settlement batches' })
  async getPendingSettlements(@Query() query: any) {
    return this.adminService.getPendingSettlements(query);
  }

  // ==================== AUDIT LOGS ====================

  @Get('audit-logs')
  @ApiOperation({ summary: 'Get audit logs', description: 'Get system audit logs with optional filters' })
  getAuditLogs(@Query() query: any) {
    return this.adminService.getAuditLogs(query);
  }
}