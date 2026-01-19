import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { BogService } from './bog.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('bog')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class BogController {
  constructor(private readonly bogService: BogService) {}

  @Post('auctions/schedule')
  @HttpCode(HttpStatus.OK)
  submitAuctionSchedule(@Body() auctionData: any) {
    return this.bogService.submitAuctionSchedule(auctionData);
  }

  @Post('auctions/:auctionId/bids')
  @HttpCode(HttpStatus.OK)
  submitBids(@Param('auctionId') auctionId: string) {
    return this.bogService.submitBids(auctionId);
  }

  @Get('auctions/:auctionId/results')
  getAuctionResults(@Param('auctionId') auctionId: string) {
    return this.bogService.getAuctionResults(auctionId);
  }

  @Post('settlement/instructions')
  @HttpCode(HttpStatus.OK)
  submitSettlementInstructions(@Body() settlementData: any) {
    return this.bogService.submitSettlementInstructions(settlementData);
  }

  @Get('market/data')
  getMarketData() {
    return this.bogService.getMarketData();
  }

  @Post('reports/weekly-position')
  @HttpCode(HttpStatus.OK)
  submitWeeklyPositionStatement(@Body() weekData: any) {
    return this.bogService.submitWeeklyPositionStatement(weekData);
  }

  @Post('reports/monthly-compliance')
  @HttpCode(HttpStatus.OK)
  submitMonthlyComplianceReport(@Body() monthData: any) {
    return this.bogService.submitMonthlyComplianceReport(monthData);
  }

  @Post('csd/sync')
  @HttpCode(HttpStatus.OK)
  syncCsdRegistry() {
    return this.bogService.syncCsdRegistry();
  }

  @Post('investors/validate')
  @HttpCode(HttpStatus.OK)
  validateInvestor(@Body() investorData: any) {
    return this.bogService.validateInvestor(investorData);
  }

  @Get('status')
  getBogStatus() {
    return this.bogService.getBogStatus();
  }

  @Post('test-connection')
  @HttpCode(HttpStatus.OK)
  testConnection() {
    return this.bogService.testConnection();
  }
}
