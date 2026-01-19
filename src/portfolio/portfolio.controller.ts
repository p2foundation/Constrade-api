import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { PortfolioService } from './portfolio.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import {
  PortfolioListResponseDto,
  HoldingDto,
  TransactionListResponseDto,
  PerformanceDto,
  GetHoldingsQueryDto,
  GetTransactionsQueryDto,
  GetPerformanceQueryDto,
} from './dto/portfolio.dto';

@ApiTags('Portfolio')
@Controller('portfolio')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get()
  @ApiOperation({
    summary: 'Get user portfolio',
    description: 'Retrieve complete portfolio information including holdings, summary, and performance data for the authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Portfolio retrieved successfully',
    type: PortfolioListResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 404,
    description: 'Portfolio not found',
  })
  getUserPortfolio(@GetCurrentUserId() userId: string) {
    return this.portfolioService.getUserPortfolio(userId);
  }

  @Get('holdings')
  @ApiOperation({
    summary: 'Get user holdings',
    description: 'Retrieve all securities holdings for the authenticated user with optional filtering and pagination.',
  })
  @ApiResponse({
    status: 200,
    description: 'Holdings retrieved successfully',
    type: PortfolioListResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'securityType', required: false, description: 'Filter by security type' })
  @ApiQuery({ name: 'maturityStatus', required: false, description: 'Filter by maturity status' })
  @ApiQuery({ name: 'minAmount', required: false, description: 'Minimum amount in GHS' })
  @ApiQuery({ name: 'maxAmount', required: false, description: 'Maximum amount in GHS' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort by field' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Sort order' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  getUserHoldings(@GetCurrentUserId() userId: string) {
    return this.portfolioService.getUserHoldings(userId);
  }

  @Get('holdings/:holdingId')
  @ApiOperation({
    summary: 'Get holding by ID',
    description: 'Retrieve detailed information about a specific security holding.',
  })
  @ApiResponse({
    status: 200,
    description: 'Holding retrieved successfully',
    type: HoldingDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Holding belongs to another user',
  })
  @ApiResponse({
    status: 404,
    description: 'Holding not found',
  })
  @ApiParam({ name: 'holdingId', description: 'Holding ID' })
  getHoldingById(
    @Param('holdingId') holdingId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.portfolioService.getHoldingById(holdingId, userId);
  }

  @Get('transactions')
  @ApiOperation({
    summary: 'Get user transactions',
    description: 'Retrieve transaction history for the authenticated user with optional filtering and pagination.',
  })
  @ApiResponse({
    status: 200,
    description: 'Transactions retrieved successfully',
    type: TransactionListResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by transaction type' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by transaction status' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Filter by start date' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Filter by end date' })
  @ApiQuery({ name: 'minAmount', required: false, description: 'Minimum amount in GHS' })
  @ApiQuery({ name: 'maxAmount', required: false, description: 'Maximum amount in GHS' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort by field' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Sort order' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  getUserTransactions(
    @GetCurrentUserId() userId: string,
  ) {
    return this.portfolioService.getUserTransactions(userId);
  }

  @Get('performance')
  @ApiOperation({
    summary: 'Get portfolio performance',
    description: 'Retrieve performance analytics for the user\'s portfolio over different time periods.',
  })
  @ApiResponse({
    status: 200,
    description: 'Performance data retrieved successfully',
    type: PerformanceDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'period', required: false, description: 'Performance period' })
  @ApiQuery({ name: 'includeDailyData', required: false, description: 'Include daily data points' })
  getPortfolioPerformance(
    @GetCurrentUserId() userId: string,
  ) {
    return this.portfolioService.getPortfolioPerformance(userId);
  }

  @Get('analytics')
  @ApiOperation({
    summary: 'Get portfolio analytics',
    description: 'Retrieve comprehensive analytics including risk metrics, allocation analysis, and performance insights.',
  })
  @ApiResponse({
    status: 200,
    description: 'Analytics retrieved successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  getPortfolioAnalytics(@GetCurrentUserId() userId: string) {
    return this.portfolioService.getPortfolioAnalytics(userId);
  }

  @Get('export')
  @ApiOperation({
    summary: 'Export portfolio statement',
    description: 'Export portfolio statement in various formats (PDF, Excel, CSV) for download.',
  })
  @ApiResponse({
    status: 200,
    description: 'Portfolio statement exported successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid export format',
  })
  @ApiQuery({ name: 'format', required: false, description: 'Export format', enum: ['PDF', 'EXCEL', 'CSV'] })
  exportPortfolioStatement(
    @GetCurrentUserId() userId: string,
    @Query('format') format: string = 'PDF',
  ) {
    return this.portfolioService.exportPortfolioStatement(userId, format);
  }

  @Get('tax-certificate/:year')
  @ApiOperation({
    summary: 'Download tax certificate',
    description: 'Download tax certificate for a specific tax year for investment income reporting.',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax certificate downloaded successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax certificate not found for specified year',
  })
  @ApiParam({ name: 'year', description: 'Tax year (e.g., 2025)', example: 2025 })
  downloadTaxCertificate(
    @GetCurrentUserId() userId: string,
    @Param('year') year: string,
  ) {
    return this.portfolioService.downloadTaxCertificate(userId, parseInt(year));
  }

  // Admin endpoints
  @Post('check-maturities')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Check upcoming maturities',
    description: 'Check for upcoming security maturities and trigger maturity notifications. Only administrators can access this endpoint.',
  })
  @ApiResponse({
    status: 200,
    description: 'Maturity check completed successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  checkUpcomingMaturities() {
    return this.portfolioService.checkUpcomingMaturities();
  }
}
