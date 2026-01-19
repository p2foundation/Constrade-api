import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { SecuritiesService } from './securities.service';
import { CreateSecurityDto } from './dto/create-security.dto';
import { UpdateSecurityDto } from './dto/update-security.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole, SecurityType } from '@prisma/client';
import {
  SecurityDto,
  SecurityListResponseDto,
  MarketSummaryDto,
  GetSecuritiesQueryDto,
} from './dto/securities.dto';

@ApiTags('Securities')
@Controller('securities')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class SecuritiesController {
  constructor(private readonly securitiesService: SecuritiesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Create a new security',
    description: 'Create a new government security. Only administrators can create securities.',
  })
  @ApiResponse({
    status: 201,
    description: 'Security created successfully',
    type: SecurityDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid security data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiBody({ type: CreateSecurityDto })
  create(@Body() createSecurityDto: CreateSecurityDto) {
    return this.securitiesService.createSecurity(createSecurityDto);
  }

  @Post('sample')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Create sample securities',
    description: 'Create sample government securities for testing purposes. Only administrators can access this endpoint.',
  })
  @ApiResponse({
    status: 200,
    description: 'Sample securities created successfully',
    type: [SecurityDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  createSample() {
    return this.securitiesService.createSampleSecurities();
  }

  @Get()
  @ApiOperation({
    summary: 'Get all securities',
    description: 'Retrieve all available government securities with market data. This endpoint is essential for mobile apps to display available instruments.',
  })
  @ApiResponse({
    status: 200,
    description: 'Securities retrieved successfully',
    type: SecurityListResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by security type' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Filter by active status' })
  @ApiQuery({ name: 'isTradable', required: false, description: 'Filter by tradable status' })
  @ApiQuery({ name: 'minMaturityDays', required: false, description: 'Minimum maturity period in days' })
  @ApiQuery({ name: 'maxMaturityDays', required: false, description: 'Maximum maturity period in days' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort by field' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Sort order' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  findAll() {
    return this.securitiesService.getAllSecurities();
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get market statistics',
    description: 'Retrieve overall market statistics and summary information for all securities.',
  })
  @ApiResponse({
    status: 200,
    description: 'Market statistics retrieved successfully',
    type: MarketSummaryDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  getMarketStats() {
    return this.securitiesService.getMarketStats();
  }

  @Get('yield-curve')
  @ApiOperation({
    summary: 'Get yield curve data',
    description: 'Retrieve current yield curve information for treasury securities. Essential for investment decisions and market analysis.',
  })
  @ApiResponse({
    status: 200,
    description: 'Yield curve data retrieved successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  getYieldCurve() {
    return this.securitiesService.getYieldCurve();
  }

  @Get('treasury-bills')
  @ApiOperation({
    summary: 'Get treasury bills',
    description: 'Retrieve all available treasury bills with their current market data and yields.',
  })
  @ApiResponse({
    status: 200,
    description: 'Treasury bills retrieved successfully',
    type: [SecurityDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  getTreasuryBills() {
    return this.securitiesService.getTreasuryBills();
  }

  @Get('treasury-bonds')
  @ApiOperation({
    summary: 'Get treasury bonds',
    description: 'Retrieve all available treasury bonds with their current market data and coupon rates.',
  })
  @ApiResponse({
    status: 200,
    description: 'Treasury bonds retrieved successfully',
    type: [SecurityDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  getTreasuryBonds() {
    return this.securitiesService.getTreasuryBonds();
  }

  @Get('search')
  @ApiOperation({
    summary: 'Search securities',
    description: 'Search for securities by name, code, or other attributes. Useful for mobile app search functionality.',
  })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
    type: [SecurityDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'q', required: true, description: 'Search query' })
  search(@Query('q') query: string) {
    return this.securitiesService.searchSecurities(query);
  }

  @Get('type/:type')
  @ApiOperation({
    summary: 'Get securities by type',
    description: 'Retrieve all securities of a specific type (treasury bills, bonds, etc.).',
  })
  @ApiResponse({
    status: 200,
    description: 'Securities retrieved successfully',
    type: [SecurityDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiParam({ name: 'type', description: 'Security type', enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'] })
  getByType(@Param('type') type: SecurityType) {
    return this.securitiesService.getSecuritiesByType(type);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get security by ID',
    description: 'Retrieve detailed information about a specific security including current market data and trading statistics.',
  })
  @ApiResponse({
    status: 200,
    description: 'Security retrieved successfully',
    type: SecurityDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 404,
    description: 'Security not found',
  })
  @ApiParam({ name: 'id', description: 'Security ID' })
  findOne(@Param('id') id: string) {
    return this.securitiesService.getSecurityById(id);
  }

  @Get(':id/performance')
  @ApiOperation({
    summary: 'Get security performance',
    description: 'Retrieve performance analytics for a specific security including historical data and returns.',
  })
  @ApiResponse({
    status: 200,
    description: 'Security performance retrieved successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 404,
    description: 'Security not found',
  })
  @ApiParam({ name: 'id', description: 'Security ID' })
  getPerformance(@Param('id') id: string) {
    return this.securitiesService.getSecurityPerformance(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Update security',
    description: 'Update security information. Only administrators can modify securities.',
  })
  @ApiResponse({
    status: 200,
    description: 'Security updated successfully',
    type: SecurityDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid update data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({
    status: 404,
    description: 'Security not found',
  })
  @ApiParam({ name: 'id', description: 'Security ID' })
  @ApiBody({ type: UpdateSecurityDto })
  update(@Param('id') id: string, @Body() updateSecurityDto: UpdateSecurityDto) {
    return this.securitiesService.updateSecurity(id, updateSecurityDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate security',
    description: 'Deactivate a security (soft delete). Only administrators can deactivate securities.',
  })
  @ApiResponse({
    status: 200,
    description: 'Security deactivated successfully',
    type: SecurityDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({
    status: 404,
    description: 'Security not found',
  })
  @ApiParam({ name: 'id', description: 'Security ID' })
  remove(@Param('id') id: string) {
    return this.securitiesService.deactivateSecurity(id);
  }
}
