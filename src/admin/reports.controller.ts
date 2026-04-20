import { Controller, Get, Param, Query, Res, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { ReportsService } from './reports.service';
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
@ApiTags('Admin Reports')
@ApiBearerAuth()
@Controller('admin/reports')
export class AdminReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get(':type')
  @ApiOperation({ summary: 'Generate report', description: 'Generate and download a report (users, auctions, transactions, bids, kyc) in CSV or PDF format' })
  async getReport(
    @Param('type') type: string,
    @Query() query: any,
    @Res() res: Response,
  ) {
    try {
      const format = (query.format || 'csv').toLowerCase();
      if (!['csv', 'pdf'].includes(format)) {
        throw new BadRequestException('Format must be csv or pdf');
      }

      const filters = {
        startDate: query.startDate,
        endDate: query.endDate,
        status: query.status,
        role: query.role,
        auctionType: query.auctionType,
        securityType: query.securityType,
        userId: query.userId,
        auctionId: query.auctionId,
      };

      let buffer: Buffer;
      const reportType = type.toLowerCase();

      switch (reportType) {
        case 'users':
          buffer = await this.reportsService.generateUserReport(format as 'csv' | 'pdf', filters);
          break;
        case 'auctions':
          buffer = await this.reportsService.generateAuctionReport(format as 'csv' | 'pdf', filters);
          break;
        case 'transactions':
          buffer = await this.reportsService.generateTransactionReport(format as 'csv' | 'pdf', filters);
          break;
        case 'bids':
          buffer = await this.reportsService.generateBidReport(format as 'csv' | 'pdf', filters);
          break;
        case 'kyc':
          buffer = await this.reportsService.generateKycReport(format as 'csv' | 'pdf', filters);
          break;
        // Coming Soon Reports
        case 'audit-trail':
        case 'compliance':
        case 'treasury-trading':
        case 'settlements':
        case 'repo-positions':
        case 'repo-collateral':
        case 'repo-exposure':
        case 'corporate-bonds':
        case 'bond-allocations':
        case 'bond-applications':
        case 'positions':
        case 'risk-exposure':
        case 'regulatory':
          const reportName = type.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          buffer = Buffer.from(`${reportName} Report\n\nComing Soon!\n\nThis report is currently under development and will be available in a future update.\n\nFor immediate assistance, please contact the development team.`);
          break;
        default:
          throw new BadRequestException(`Unknown report type: ${type}`);
      }

      // Set appropriate content type and headers
      const contentType = format === 'pdf' ? 'application/pdf' : 'text/csv';
      const extension = format === 'pdf' ? 'pdf' : 'csv';
      
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename=${reportType}-report.${extension}`);
      res.send(buffer);
    } catch (e: any) {
      // Return error as plain text to avoid frontend crashes
      const message = `Error generating report (${type}): ${e?.message || 'Unknown error'}`;
      res.setHeader('Content-Type', 'text/plain');
      res.status(e.status || 500).send(message);
    }
  }
}
