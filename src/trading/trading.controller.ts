import {
  Controller,
  Post,
  Get,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { TradingService } from './trading.service';
import { PositionService } from './position.service';
import { PlaceOrderDto } from './dto/place-order.dto';
import { CancelOrderDto } from './dto/trading.dto';
import { ModifyOrderDto } from './dto/modify-order.dto';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import {
  OrderDto,
  TradeDto,
  OrderListResponseDto,
  TradeListResponseDto,
  CreateOrderResponseDto,
  GetOrdersQueryDto,
  GetTradesQueryDto,
  MarketDataResponseDto,
} from './dto/trading.dto';

@ApiTags('Trading')
@Controller('trading')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class TradingController {
  constructor(
    private readonly tradingService: TradingService,
    private readonly positionService: PositionService,
  ) {}

  /**
   * Place a new order
   * POST /api/v1/trading/orders
   */
  @Post('orders')
  @ApiOperation({
    summary: 'Place a new order',
    description: 'Submit a new buy or sell order for secondary market trading. Supports market and limit orders with various validity periods.',
  })
  @ApiResponse({
    status: 201,
    description: 'Order placed successfully',
    type: CreateOrderResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid order data or insufficient funds',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 404,
    description: 'Security not found or market closed',
  })
  @ApiBody({ type: PlaceOrderDto })
  async placeOrder(@GetCurrentUserId() userId: string, @Body() dto: PlaceOrderDto) {
    return this.tradingService.placeOrder(userId, dto);
  }

  /**
   * Cancel an order
   * DELETE /api/v1/trading/orders/:orderId
   */
  @Delete('orders/:orderId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel an order',
    description: 'Cancel a pending order. Only orders that have not been fully executed can be cancelled.',
  })
  @ApiResponse({
    status: 200,
    description: 'Order cancelled successfully',
    type: OrderDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Order cannot be cancelled',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Order belongs to another user',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  @ApiParam({ name: 'orderId', description: 'Order ID' })
  @ApiBody({ type: CancelOrderDto })
  async cancelOrder(@GetCurrentUserId() userId: string, @Param('orderId') orderId: string, @Body() cancelDto: CancelOrderDto) {
    return this.tradingService.cancelOrder(userId, orderId);
  }

  /**
   * Modify an order
   * PATCH /api/v1/trading/orders/:orderId
   */
  @Patch('orders/:orderId')
  @ApiOperation({
    summary: 'Modify an order',
    description: 'Modify a pending order\'s amount or price. Only orders that have not been executed can be modified.',
  })
  @ApiResponse({
    status: 200,
    description: 'Order modified successfully',
    type: OrderDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Order cannot be modified',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Order belongs to another user',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  @ApiParam({ name: 'orderId', description: 'Order ID' })
  @ApiBody({ type: ModifyOrderDto })
  async modifyOrder(
    @GetCurrentUserId() userId: string,
    @Param('orderId') orderId: string,
    @Body() dto: ModifyOrderDto,
  ) {
    return this.tradingService.modifyOrder(userId, orderId, dto);
  }

  /**
   * Get user orders with filters
   * GET /api/v1/trading/orders?status=OPEN&securityId=xxx
   */
  @Get('orders')
  @ApiOperation({
    summary: 'Get user orders',
    description: 'Retrieve all orders placed by the authenticated user with optional filtering and pagination.',
  })
  @ApiResponse({
    status: 200,
    description: 'Orders retrieved successfully',
    type: OrderListResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'securityId', required: false, description: 'Filter by security ID' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by order type' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by order status' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Filter by start date' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Filter by end date' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort by field' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Sort order' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  async getOrders(
    @GetCurrentUserId() userId: string,
    @Query() query: GetOrdersQueryDto,
  ) {
    return this.tradingService.getOrders(userId, query);
  }

  /**
   * Get order details
   * GET /api/v1/trading/orders/:orderId
   */
  @Get('orders/:orderId')
  @ApiOperation({
    summary: 'Get order details',
    description: 'Retrieve detailed information about a specific order.',
  })
  @ApiResponse({
    status: 200,
    description: 'Order details retrieved successfully',
    type: OrderDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Order belongs to another user',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  @ApiParam({ name: 'orderId', description: 'Order ID' })
  async getOrderDetails(@GetCurrentUserId() userId: string, @Param('orderId') orderId: string) {
    return this.tradingService.getOrderDetails(userId, orderId);
  }

  /**
   * Get user trades with filters
   * GET /api/v1/trading/trades?securityId=xxx&from=2025-01-01&to=2025-01-31
   */
  @Get('trades')
  @ApiOperation({
    summary: 'Get user trades',
    description: 'Retrieve all executed trades for the authenticated user with optional filtering and pagination.',
  })
  @ApiResponse({
    status: 200,
    description: 'Trades retrieved successfully',
    type: TradeListResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiQuery({ name: 'securityId', required: false, description: 'Filter by security ID' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by trade type' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Filter by start date' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Filter by end date' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort by field' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Sort order' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  async getTrades(
    @GetCurrentUserId() userId: string,
    @Query() query: GetTradesQueryDto,
  ) {
    return this.tradingService.getTrades(userId, query);
  }

  /**
   * Get trade details
   * GET /api/v1/trading/trades/:tradeId
   */
  @Get('trades/:tradeId')
  @ApiOperation({
    summary: 'Get trade details',
    description: 'Retrieve detailed information about a specific executed trade.',
  })
  @ApiResponse({
    status: 200,
    description: 'Trade details retrieved successfully',
    type: TradeDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Trade belongs to another user',
  })
  @ApiResponse({
    status: 404,
    description: 'Trade not found',
  })
  @ApiParam({ name: 'tradeId', description: 'Trade ID' })
  async getTradeDetails(@GetCurrentUserId() userId: string, @Param('tradeId') tradeId: string) {
    return this.tradingService.getTradeDetails(userId, tradeId);
  }

  /**
   * Get all user positions
   * GET /api/v1/trading/positions
   */
  @Get('positions')
  @ApiOperation({
    summary: 'Get all user positions',
    description: 'Retrieve all current trading positions held by the authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Positions retrieved successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  async getAllPositions(@GetCurrentUserId() userId: string) {
    return this.positionService.getAllPositions(userId);
  }

  /**
   * Get position details for a specific security
   * GET /api/v1/trading/positions/:securityId
   */
  @Get('positions/:securityId')
  @ApiOperation({
    summary: 'Get position details',
    description: 'Retrieve detailed position information for a specific security.',
  })
  @ApiResponse({
    status: 200,
    description: 'Position details retrieved successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 404,
    description: 'Position not found',
  })
  @ApiParam({ name: 'securityId', description: 'Security ID' })
  async getPosition(@GetCurrentUserId() userId: string, @Param('securityId') securityId: string) {
    return this.positionService.getPosition(userId, securityId);
  }

  /**
   * Get position summary with P&L breakdown
   * GET /api/v1/trading/positions-summary
   */
  @Get('positions-summary')
  @ApiOperation({
    summary: 'Get position summary',
    description: 'Retrieve comprehensive position summary including P&L breakdown, allocation, and risk metrics.',
  })
  @ApiResponse({
    status: 200,
    description: 'Position summary retrieved successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  async getPositionSummary(@GetCurrentUserId() userId: string) {
    return this.positionService.getPositionSummary(userId);
  }

  /**
   * Get portfolio value
   * GET /api/v1/trading/portfolio/value
   */
  @Get('portfolio/value')
  @ApiOperation({
    summary: 'Get portfolio value',
    description: 'Retrieve current portfolio valuation including unrealized P&L.',
  })
  @ApiResponse({
    status: 200,
    description: 'Portfolio value retrieved successfully',
    type: 'object',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  async getPortfolioValue(@GetCurrentUserId() userId: string) {
    const value = await this.positionService.getPortfolioValue(userId);
    return { portfolioValue: value };
  }
}
