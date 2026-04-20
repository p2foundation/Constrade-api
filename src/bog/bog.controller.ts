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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BogService } from './bog.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Bank of Ghana (BoG) Integration')
@ApiBearerAuth()
@Controller('bog')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class BogController {
  constructor(private readonly bogService: BogService) {}

  @Post('auctions/schedule')
  @ApiOperation({ summary: 'Submit auction schedule to BoG', description: 'Submit the auction schedule to Bank of Ghana for approval' })
  @ApiResponse({ status: 200, description: 'Auction schedule submitted' })
  @HttpCode(HttpStatus.OK)
  submitAuctionSchedule(@Body() auctionData: any) {
    return this.bogService.submitAuctionSchedule(auctionData);
  }

  @Post('auctions/:auctionId/bids')
  @ApiOperation({ summary: 'Submit omnibus bids to BoG', description: 'Submit aggregated PD bids to Bank of Ghana for an auction' })
  @ApiResponse({ status: 200, description: 'Bids submitted successfully' })
  @HttpCode(HttpStatus.OK)
  submitBids(@Param('auctionId') auctionId: string) {
    return this.bogService.submitBids(auctionId);
  }

  @Get('auctions/:auctionId/results')
  @ApiOperation({ summary: 'Get auction results from BoG', description: 'Retrieve auction results and allocations from Bank of Ghana' })
  @ApiResponse({ status: 200, description: 'Auction results' })
  getAuctionResults(@Param('auctionId') auctionId: string) {
    return this.bogService.getAuctionResults(auctionId);
  }

  @Post('settlement/instructions')
  @ApiOperation({ summary: 'Submit settlement instructions', description: 'Submit CSD settlement instructions to Bank of Ghana' })
  @ApiResponse({ status: 200, description: 'Settlement instructions submitted' })
  @HttpCode(HttpStatus.OK)
  submitSettlementInstructions(@Body() settlementData: any) {
    return this.bogService.submitSettlementInstructions(settlementData);
  }

  @Get('market/data')
  @ApiOperation({ summary: 'Get BoG market data', description: 'Get current market data from Bank of Ghana' })
  @ApiResponse({ status: 200, description: 'Market data' })
  getMarketData() {
    return this.bogService.getMarketData();
  }

  @Post('reports/weekly-position')
  @ApiOperation({ summary: 'Submit weekly position statement', description: 'Submit weekly position statement to BoG as required by regulation' })
  @ApiResponse({ status: 200, description: 'Report submitted' })
  @HttpCode(HttpStatus.OK)
  submitWeeklyPositionStatement(@Body() weekData: any) {
    return this.bogService.submitWeeklyPositionStatement(weekData);
  }

  @Post('reports/monthly-compliance')
  @ApiOperation({ summary: 'Submit monthly compliance report', description: 'Submit monthly compliance report to BoG' })
  @ApiResponse({ status: 200, description: 'Report submitted' })
  @HttpCode(HttpStatus.OK)
  submitMonthlyComplianceReport(@Body() monthData: any) {
    return this.bogService.submitMonthlyComplianceReport(monthData);
  }

  @Post('csd/sync')
  @ApiOperation({ summary: 'Sync CSD registry', description: 'Synchronize the Central Securities Depository registry' })
  @ApiResponse({ status: 200, description: 'CSD registry synced' })
  @HttpCode(HttpStatus.OK)
  syncCsdRegistry() {
    return this.bogService.syncCsdRegistry();
  }

  @Post('investors/validate')
  @ApiOperation({ summary: 'Validate investor with BoG', description: 'Validate an investor against BoG/CSD records' })
  @ApiResponse({ status: 200, description: 'Validation result' })
  @HttpCode(HttpStatus.OK)
  validateInvestor(@Body() investorData: any) {
    return this.bogService.validateInvestor(investorData);
  }

  @Get('status')
  @ApiOperation({ summary: 'Get BoG integration status', description: 'Check the status of the BoG integration connection' })
  @ApiResponse({ status: 200, description: 'Integration status' })
  getBogStatus() {
    return this.bogService.getBogStatus();
  }

  @Post('test-connection')
  @ApiOperation({ summary: 'Test BoG connection', description: 'Test connectivity to Bank of Ghana systems' })
  @ApiResponse({ status: 200, description: 'Connection test result' })
  @HttpCode(HttpStatus.OK)
  testConnection() {
    return this.bogService.testConnection();
  }
}
