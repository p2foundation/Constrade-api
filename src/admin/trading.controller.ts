import {
  Controller,
  Get,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { TradingStatsService } from './trading-stats.service';

@ApiTags('Admin Trading')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, IpWhitelistGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.DEVELOPER)
@Controller('admin/trading-test')
export class AdminTradingTestController {
  @Get('ping')
  @ApiOperation({ summary: 'Ping test', description: 'Test admin trading controller routing' })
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
@ApiTags('Admin Trading')
@ApiBearerAuth()
@Controller('admin/trading')
export class AdminTradingController {
  constructor(
    private readonly tradingStatsService: TradingStatsService,
  ) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get trading statistics', description: 'Get trading statistics for admin dashboard' })
  async getTradingStats() {
    return this.tradingStatsService.getTradingStats();
  }

  @Get('treasury-bills')
  @ApiOperation({ summary: 'Get treasury bills', description: 'Get treasury bills auctions list with filters' })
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

  @Get('government-bonds')
  @ApiOperation({ summary: 'Get government bonds', description: 'Get government bonds auctions list with filters' })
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

  @Get('repos')
  @ApiOperation({ summary: 'Get repo agreements', description: 'Get repo agreements list with filters' })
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

  @Get('corporate-bonds')
  @ApiOperation({ summary: 'Get corporate bonds', description: 'Get corporate bond issues list with filters' })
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
