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
import { ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { BogComplianceService } from '../bog/bog-compliance.service';
import { CsdFileService } from './csd-file.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';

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
  getDashboardOverview() {
    return this.adminService.getDashboardOverview();
  }

  // ==================== USER MANAGEMENT ====================

  @Get('users/stats')
  getUserStats() {
    return this.adminService.getUserStats();
  }

  @Get('users')
  getUsers(@Query() query: any) {
    return this.adminService.getUsers(query);
  }

  // CSD Account Management endpoints (must come before :id route)
  @Get('users/csd')
  getCsdAccounts(@Query() query: any) {
    return this.adminService.getCsdAccounts(query);
  }

  @Get('users/csd/stats')
  getCsdStats() {
    return this.adminService.getCsdStats();
  }

  @Get('users/:id')
  getUserById(@Param('id') userId: string) {
    return this.adminService.getUserById(userId);
  }

  @Put('users/:id/status')
  updateUserStatus(
    @Param('id') userId: string,
    @Body() updateUserStatusDto: any,
  ) {
    return this.adminService.updateUserStatus(userId, updateUserStatusDto);
  }

  @Put('users/:id/role')
  updateUserRole(
    @Param('id') userId: string,
    @Body('role') role: string,
    @Body('updatedBy') updatedBy: string,
  ) {
    return this.adminService.updateUserRole(userId, role as any, updatedBy);
  }

  @Put('users/:id')
  updateUser(
    @Param('id') userId: string,
    @Body() updateData: any,
    @Body('updatedBy') updatedBy: string,
  ) {
    return this.adminService.updateUser(userId, updateData, updatedBy);
  }

  @Post('users/:id/activate')
  @HttpCode(HttpStatus.OK)
  activateUser(
    @Param('id') userId: string,
    @Body('activatedBy') activatedBy: string,
  ) {
    return this.adminService.activateUser(userId, activatedBy);
  }

  @Post('users/:id/suspend')
  @HttpCode(HttpStatus.OK)
  suspendUser(
    @Param('id') userId: string,
    @Body('reason') reason: string,
    @Body('suspendedBy') suspendedBy: string,
  ) {
    return this.adminService.suspendUser(userId, reason, suspendedBy);
  }

  @Post('users/:id/deactivate')
  @HttpCode(HttpStatus.OK)
  deactivateUser(
    @Param('id') userId: string,
    @Body('reason') reason: string,
    @Body('deactivatedBy') deactivatedBy: string,
  ) {
    return this.adminService.deactivateUser(userId, reason, deactivatedBy);
  }

  @Delete('users/:id')
  deleteUser(
    @Param('id') userId: string,
    @Body('deletedBy') deletedBy: string,
  ) {
    return this.adminService.deleteUser(userId, deletedBy);
  }

  // ==================== SYSTEM SETTINGS ====================

  @Get('system/settings')
  getSystemSettings() {
    return this.adminService.getSystemSettings();
  }

  @Put('system/settings')
  updateSystemSettings(@Body() settings: any) {
    return this.adminService.updateSystemSettings(settings);
  }

  // ==================== AUCTION MANAGEMENT ====================

  @Get('auctions')
  getAuctions(@Query() query: any) {
    return this.adminService.getAuctions(query);
  }

  @Get('auctions/:id')
  getAuctionById(@Param('id') auctionId: string) {
    return this.adminService.getAuctionById(auctionId);
  }

  @Post('auctions')
  @HttpCode(HttpStatus.CREATED)
  createAuction(
    @Body() auctionData: any,
    @GetCurrentUserId() createdBy: string,
  ) {
    return this.adminService.createAuction(auctionData, createdBy);
  }

  @Put('auctions/:id')
  updateAuction(
    @Param('id') auctionId: string,
    @Body() updateData: any,
    @GetCurrentUserId() updatedBy: string,
  ) {
    return this.adminService.updateAuction(auctionId, updateData, updatedBy);
  }

  @Post('auctions/:id/open')
  @HttpCode(HttpStatus.OK)
  openAuction(
    @Param('id') auctionId: string,
    @GetCurrentUserId() openedBy: string,
  ) {
    return this.adminService.openAuction(auctionId, openedBy);
  }

  @Post('auctions/:id/close')
  @HttpCode(HttpStatus.OK)
  closeAuction(
    @Param('id') auctionId: string,
    @GetCurrentUserId() closedBy: string,
  ) {
    return this.adminService.closeAuction(auctionId, closedBy);
  }

  @Post('auctions/:id/results')
  @HttpCode(HttpStatus.OK)
  processAuctionResults(
    @Param('id') auctionId: string,
    @Body() results: any,
    @GetCurrentUserId() processedBy: string,
  ) {
    return this.adminService.processAuctionResults(auctionId, results, processedBy);
  }

  @Get('auctions/:id/bids')
  getAuctionBids(@Param('id') auctionId: string) {
    return this.adminService.getAuctionBids(auctionId);
  }

  // ==================== PD SUBMISSION MANAGEMENT ====================

  @Get('pd-submissions')
  getPdSubmissions(@Query() query: any) {
    return this.adminService.getPdSubmissions(query);
  }

  @Get('pd-submissions/:id')
  getPdSubmissionById(@Param('id') id: string) {
    return this.adminService.getPdSubmissionById(id);
  }

  @Post('pd-submissions/aggregate')
  @HttpCode(HttpStatus.CREATED)
  createPdSubmissionFromAuction(
    @Body('auctionId') auctionId: string,
    @Body('createdBy') createdBy: string,
  ) {
    return this.adminService.createPdSubmissionFromAuction(auctionId, createdBy);
  }

  @Post('pd-submissions/:id/submit')
  @HttpCode(HttpStatus.OK)
  submitPdSubmissionToBog(
    @Param('id') id: string,
    @Body('submittedBy') submittedBy: string,
  ) {
    return this.adminService.submitPdSubmissionToBog(id, submittedBy);
  }

  // ==================== REPORTS ====================

  @Get('reports/:type')
  getReports(
    @Param('type') type: string,
    @Query() params: any,
  ) {
    return this.adminService.getReports(type, params);
  }

  @Get('reports/:type/export')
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
  async getSettlementBatches(@Query() query: any) {
    return this.adminService.getSettlementBatches(query);
  }

  @Get('settlements/batches/:id')
  async getSettlementBatch(@Param('id') id: string) {
    return this.adminService.getSettlementBatch(id);
  }

  @Get('settlements/batches/:id/instructions')
  async getSettlementInstructions(@Param('id') batchId: string) {
    return this.adminService.getSettlementInstructions(batchId);
  }

  @Post('settlements/batches')
  @HttpCode(HttpStatus.CREATED)
  async createSettlementBatch(@Body() data: any) {
    return this.adminService.createSettlementBatch(data);
  }

  @Post('settlements/generate')
  @HttpCode(HttpStatus.CREATED)
  async generateSettlementInstructions(@Body() data: any) {
    return this.bogComplianceService.generateSettlementInstructions(data);
  }

  @Post('settlements/batches/:id/generate-file')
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
  @HttpCode(HttpStatus.OK)
  async uploadToCsd(@Param('id') batchId: string) {
    return this.adminService.uploadSettlementBatchToCsd(batchId);
  }

  @Post('settlements/batches/:id/confirm')
  @HttpCode(HttpStatus.OK)
  async confirmSettlement(@Param('id') batchId: string) {
    return this.adminService.confirmSettlementBatch(batchId);
  }

  @Get('settlements/pending')
  async getPendingSettlements(@Query() query: any) {
    return this.adminService.getPendingSettlements(query);
  }

  // ==================== AUDIT LOGS ====================

  @Get('audit-logs')
  getAuditLogs(@Query() query: any) {
    return this.adminService.getAuditLogs(query);
  }
}