import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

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

  // GET /api/v1/admin/analytics/dashboard
  @Get('dashboard')
  getDashboard(@Query('period') period?: '7d' | '30d' | '90d' | '1y') {
    return this.adminService.getDashboardMetrics(period);
  }

  // GET /api/v1/admin/analytics/users
  @Get('users')
  getUserMetrics(@Query('period') period?: '7d' | '30d' | '90d' | '1y') {
    return this.adminService.getUserMetrics(period);
  }

  // GET /api/v1/admin/analytics/auction-volume
  @Get('auction-volume')
  getAuctionVolume(@Query('period') period?: '7d' | '30d' | '90d' | '1y') {
    return this.adminService.getAuctionVolumeTrend(period);
  }

  // GET /api/v1/admin/analytics/auctions/:auctionId
  @Get('auctions/:auctionId')
  getAuctionMetrics(@Param('auctionId') auctionId: string) {
    return this.adminService.getAuctionMetrics(auctionId);
  }
}
