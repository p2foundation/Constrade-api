import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AuctionService } from './auction.service';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { UpdateAuctionDto } from './dto/update-auction.dto';
import { CreateBidDto } from './dto/create-bid.dto';
import { 
  AuctionDto, 
  BidDto, 
  AuctionListResponseDto, 
  BidListResponseDto, 
  CreateBidResponseDto,
  GetAuctionsQueryDto,
  GetBidsQueryDto
} from './dto/auction.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Auctions')
@Controller('auctions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class AuctionController {
  constructor(private readonly auctionService: AuctionService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Create a new auction',
    description: 'Create a new treasury auction. Only administrators can create auctions.',
  })
  @ApiResponse({
    status: 201,
    description: 'Auction created successfully',
    type: AuctionDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid auction data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiBody({ type: CreateAuctionDto })
  create(@Body() createAuctionDto: CreateAuctionDto) {
    return this.auctionService.createAuction(createAuctionDto);
  }

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Get all auctions',
    description: 'Retrieve a paginated list of all treasury auctions with optional filtering.',
  })
  @ApiResponse({
    status: 200,
    description: 'Auctions retrieved successfully',
    type: AuctionListResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'securityType', required: false, description: 'Filter by security type' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by auction status' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  findAll() {
    return this.auctionService.getAllAuctions();
  }

  @Public()
  @Get('upcoming')
  @ApiOperation({
    summary: 'Get upcoming auctions',
    description: 'Retrieve all upcoming treasury auctions that are not yet open for bidding.',
  })
  @ApiResponse({
    status: 200,
    description: 'Upcoming auctions retrieved successfully',
    type: [AuctionDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  getUpcoming() {
    return this.auctionService.getUpcomingAuctions();
  }

  @Public()
  @Get('open')
  @ApiOperation({
    summary: 'Get open auctions',
    description: 'Retrieve all currently open treasury auctions available for bidding.',
  })
  @ApiResponse({
    status: 200,
    description: 'Open auctions retrieved successfully',
    type: [AuctionDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  getOpen() {
    return this.auctionService.getOpenAuctions();
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Update auction',
    description: 'Update auction details. Only administrators can modify auctions.',
  })
  @ApiResponse({
    status: 200,
    description: 'Auction updated successfully',
    type: AuctionDto,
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
    description: 'Auction not found',
  })
  @ApiParam({ name: 'id', description: 'Auction ID' })
  @ApiBody({ type: UpdateAuctionDto })
  update(@Param('id') id: string, @Body() updateAuctionDto: UpdateAuctionDto) {
    return this.auctionService.updateAuction(id, updateAuctionDto);
  }

  @Post(':id/open')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Open auction for bidding',
    description: 'Open an auction to accept bids from users. Only administrators can open auctions.',
  })
  @ApiResponse({
    status: 200,
    description: 'Auction opened successfully',
    type: AuctionDto,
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
    description: 'Auction not found',
  })
  @ApiParam({ name: 'id', description: 'Auction ID' })
  openAuction(@Param('id') id: string) {
    return this.auctionService.openAuction(id);
  }

  @Post(':id/close')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Close auction',
    description: 'Close an auction to stop accepting bids. Only administrators can close auctions.',
  })
  @ApiResponse({
    status: 200,
    description: 'Auction closed successfully',
    type: AuctionDto,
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
    description: 'Auction not found',
  })
  @ApiParam({ name: 'id', description: 'Auction ID' })
  closeAuction(@Param('id') id: string) {
    return this.auctionService.closeAuction(id);
  }

  @Post(':id/process-results')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Process auction results',
    description: 'Process and allocate auction results to winning bids. Only administrators can process results.',
  })
  @ApiResponse({
    status: 200,
    description: 'Auction results processed successfully',
    type: AuctionDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid results data',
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
    description: 'Auction not found',
  })
  @ApiParam({ name: 'id', description: 'Auction ID' })
  @ApiBody({ description: 'Auction results data', required: true })
  processResults(@Param('id') id: string, @Body() results: any) {
    return this.auctionService.processAuctionResults(id, results);
  }

  @Post('bid')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Place a bid',
    description: 'Submit a bid for an open treasury auction. Users can place competitive or non-competitive bids.',
  })
  @ApiResponse({
    status: 201,
    description: 'Bid placed successfully',
    type: CreateBidResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid bid data or insufficient funds',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 404,
    description: 'Auction not found or closed',
  })
  @ApiBody({ type: CreateBidDto })
  placeBid(@Body() createBidDto: CreateBidDto, @GetCurrentUserId() userId: string) {
    return this.auctionService.placeBid(userId, createBidDto);
  }

  @Get('my-bids')
  @ApiOperation({
    summary: 'Get user bids',
    description: 'Retrieve all bids placed by the currently authenticated user with optional filtering.',
  })
  @ApiResponse({
    status: 200,
    description: 'User bids retrieved successfully',
    type: BidListResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'auctionId', required: false, description: 'Filter by auction ID' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by bid status' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by bid type' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  getUserBids(@GetCurrentUserId() userId: string) {
    return this.auctionService.getUserBids(userId);
  }

  @Get('my-settlements')
  @ApiOperation({
    summary: 'Get user settlements',
    description: 'Retrieve all pending settlements for allocated bids for the currently authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'User settlements retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  getUserSettlements(@GetCurrentUserId() userId: string) {
    return this.auctionService.getUserSettlements(userId);
  }

  @Delete('bids/:bidId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel bid',
    description: 'Cancel a pending bid. Users can only cancel their own bids that have not been processed.',
  })
  @ApiResponse({
    status: 200,
    description: 'Bid cancelled successfully',
    type: BidDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Cannot cancel processed bid or bid belongs to another user',
  })
  @ApiResponse({
    status: 404,
    description: 'Bid not found',
  })
  @ApiParam({ name: 'bidId', description: 'Bid ID' })
  cancelBid(@Param('bidId') bidId: string, @GetCurrentUserId() userId: string) {
    return this.auctionService.cancelBid(userId, bidId);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get auction by ID',
    description: 'Retrieve detailed information about a specific treasury auction.',
  })
  @ApiResponse({
    status: 200,
    description: 'Auction retrieved successfully',
    type: AuctionDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 404,
    description: 'Auction not found',
  })
  @ApiParam({ name: 'id', description: 'Auction ID' })
  findOne(@Param('id') id: string) {
    return this.auctionService.getAuctionById(id);
  }
}
