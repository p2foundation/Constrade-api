import { Controller, Get, Post, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { SettlementService } from './settlement.service';
import { JwtAuthGuard, AtGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Settlement')
@Controller('settlement')
export class SettlementController {
  constructor(private readonly settlementService: SettlementService) {}

  @Get('bank-details')
  @Public()
  @ApiOperation({ summary: 'Get settlement bank details', description: 'Get Constant Capital settlement bank account details for fund transfers.' })
  @ApiResponse({ status: 200, description: 'Bank details retrieved successfully' })
  getBankDetails() {
    return this.settlementService.getSettlementBankDetails();
  }

  @Get('timeline')
  @Public()
  @ApiOperation({ summary: 'Get settlement timeline', description: 'Get the auction and settlement activity timeline.' })
  @ApiResponse({ status: 200, description: 'Timeline retrieved successfully' })
  getTimeline() {
    return this.settlementService.getSettlementTimeline();
  }

  @Get('my-settlements')
  @UseGuards(AtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get my pending settlements', description: 'Get all pending settlements for the authenticated user.' })
  @ApiResponse({ status: 200, description: 'Settlements retrieved successfully' })
  getMySettlements(@GetCurrentUserId() userId: string) {
    return this.settlementService.getUserPendingSettlements(userId);
  }

  @Get('admin/pending')
  @UseGuards(AtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get all pending settlements (Admin)', description: 'Get all pending settlements across all users.' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Settlements retrieved successfully' })
  getAllPendingSettlements(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.settlementService.getAllPendingSettlements(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 50,
    );
  }

  @Post('admin/confirm/:allotmentId')
  @UseGuards(AtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm settlement (Admin)', description: 'Confirm that payment has been received for an allotment.' })
  @ApiParam({ name: 'allotmentId', description: 'Allotment ID' })
  @ApiResponse({ status: 200, description: 'Settlement confirmed successfully' })
  confirmSettlement(
    @Param('allotmentId') allotmentId: string,
    @Body() body: { paymentReference: string },
  ) {
    return this.settlementService.confirmSettlement(allotmentId, body.paymentReference);
  }

  @Post('admin/distribute-notes/:auctionId')
  @UseGuards(AtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Distribute contract notes (Admin)', description: 'Send contract notes via email to all allocated users for an auction.' })
  @ApiParam({ name: 'auctionId', description: 'Auction ID' })
  @ApiResponse({ status: 200, description: 'Contract notes distributed' })
  distributeContractNotes(@Param('auctionId') auctionId: string) {
    return this.settlementService.distributeContractNotes(auctionId);
  }

  @Get('admin/auction-summary/:auctionId')
  @UseGuards(AtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get auction settlement summary (Admin)', description: 'Get settlement summary for a specific auction.' })
  @ApiParam({ name: 'auctionId', description: 'Auction ID' })
  @ApiResponse({ status: 200, description: 'Summary retrieved successfully' })
  getAuctionSettlementSummary(@Param('auctionId') auctionId: string) {
    return this.settlementService.getAuctionSettlementSummary(auctionId);
  }
}
