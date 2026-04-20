import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Admin Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, IpWhitelistGuard)
@Roles(
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
  UserRole.DEVELOPER,
  UserRole.ANALYST,
  UserRole.PRIMARY_DEALER,
  UserRole.COMPLIANCE_OFFICER,
)
@Controller('admin/analytics')
export class AdminAnalyticsController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard metrics', description: 'Get analytics dashboard metrics for a given period' })
  getDashboard(@Query('period') period?: '7d' | '30d' | '90d' | '1y') {
    return this.adminService.getDashboardMetrics(period);
  }

  @Get('users')
  @ApiOperation({ summary: 'Get user metrics', description: 'Get user registration and activity metrics' })
  getUserMetrics(@Query('period') period?: '7d' | '30d' | '90d' | '1y') {
    return this.adminService.getUserMetrics(period);
  }

  @Get('auction-volume')
  @ApiOperation({ summary: 'Get auction volume trend', description: 'Get auction volume trend data over time' })
  getAuctionVolume(@Query('period') period?: '7d' | '30d' | '90d' | '1y') {
    return this.adminService.getAuctionVolumeTrend(period);
  }

  @Get('auctions/:auctionId')
  @ApiOperation({ summary: 'Get auction metrics', description: 'Get detailed metrics for a specific auction' })
  getAuctionMetrics(@Param('auctionId') auctionId: string) {
    return this.adminService.getAuctionMetrics(auctionId);
  }
}
