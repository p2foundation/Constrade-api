import {
  Controller,
  Get,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { TradingStatsService } from './trading-stats.service';

// Simple test endpoint (guarded)
@UseGuards(JwtAuthGuard, RolesGuard, IpWhitelistGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.DEVELOPER)
@Controller('admin/trading-test')
export class AdminTradingTestController {
  @Get('ping')
  getPing() {
    return {
      message: '✅ Admin trading controller routing works!',
      timestamp: new Date().toISOString(),
    };
  }
}

@UseGuards(JwtAuthGuard, RolesGuard, IpWhitelistGuard)
@Roles(
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
  UserRole.DEVELOPER,
  UserRole.ANALYST,
  UserRole.PRIMARY_DEALER,
)
@Controller('admin/trading')
export class AdminTradingController {
  constructor(
    private readonly tradingStatsService: TradingStatsService,
  ) {}

  /**
   * Get trading statistics for admin dashboard
   * GET /api/v1/admin/trading/stats
   */
  @Get('stats')
  async getTradingStats() {
    return this.tradingStatsService.getTradingStats();
  }

  /**
   * Get treasury bills auctions list
   * GET /api/v1/admin/trading/treasury-bills
   */
  @Get('treasury-bills')
  async getTreasuryBills(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tradingStatsService.getTreasuryBills({
      status,
      search,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
  }

  /**
   * Get government bonds auctions list
   * GET /api/v1/admin/trading/government-bonds
   */
  @Get('government-bonds')
  async getGovernmentBonds(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tradingStatsService.getGovernmentBonds({
      status,
      search,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
  }

  /**
   * Get repo agreements list
   * GET /api/v1/admin/trading/repos
   */
  @Get('repos')
  async getRepoAgreements(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tradingStatsService.getRepoAgreements({
      status,
      search,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
  }

  /**
   * Get corporate bond issues list
   * GET /api/v1/admin/trading/corporate-bonds
   */
  @Get('corporate-bonds')
  async getCorporateBondIssues(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tradingStatsService.getCorporateBondIssues({
      status,
      search,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
  }
}
