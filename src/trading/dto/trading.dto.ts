import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, IsNotEmpty, Min, Max, IsDate } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({
    description: 'Security ID to trade',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  securityId: string;

  @ApiProperty({
    description: 'Order type',
    example: 'BUY',
    enum: ['BUY', 'SELL'],
  })
  @IsEnum(['BUY', 'SELL'])
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Order amount in Ghana Cedis (GHS)',
    example: 10000,
    minimum: 1000,
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(1000)
  amount: number;

  @ApiProperty({
    description: 'Price type',
    example: 'LIMIT',
    enum: ['MARKET', 'LIMIT'],
  })
  @IsEnum(['MARKET', 'LIMIT'])
  @IsNotEmpty()
  priceType: string;

  @ApiPropertyOptional({
    description: 'Limit price in GHS (required for LIMIT orders)',
    example: 9950,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  limitPrice?: number;

  @ApiPropertyOptional({
    description: 'Order validity period',
    example: 'DAY',
    enum: ['DAY', 'GTC', 'IOC', 'FOK'],
  })
  @IsOptional()
  @IsEnum(['DAY', 'GTC', 'IOC', 'FOK'])
  validity?: string = 'DAY';

  @ApiPropertyOptional({
    description: 'Order notes for internal reference',
    example: 'Secondary market purchase for portfolio diversification',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class SecurityMarketDataDto {
  @ApiProperty({
    description: 'Security ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Security name',
    example: '91-Day Treasury Bill',
  })
  name: string;

  @ApiProperty({
    description: 'Security code',
    example: 'TB091',
  })
  code: string;

  @ApiProperty({
    description: 'Security type',
    example: 'TREASURY_BILL',
    enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'],
  })
  type: string;

  @ApiProperty({
    description: 'Current market price in GHS',
    example: 9950.50,
  })
  currentPrice: number;

  @ApiProperty({
    description: 'Bid price in GHS',
    example: 9945.00,
  })
  bidPrice: number;

  @ApiProperty({
    description: 'Ask price in GHS',
    example: 9955.00,
  })
  askPrice: number;

  @ApiProperty({
    description: 'Day change in GHS',
    example: 25.50,
  })
  dayChange: number;

  @ApiProperty({
    description: 'Day change percentage',
    example: 0.26,
  })
  dayChangePercent: number;

  @ApiProperty({
    description: 'Volume traded in GHS',
    example: 2500000,
  })
  volume: number;

  @ApiProperty({
    description: 'Yield to maturity percentage',
    example: 28.75,
  })
  yield: number;

  @ApiProperty({
    description: 'Last trade time',
    example: '2025-11-26T15:30:00.000Z',
    format: 'date-time',
  })
  lastTradeTime: Date;

  @ApiProperty({
    description: 'Market status',
    example: 'OPEN',
    enum: ['OPEN', 'CLOSED', 'PRE_MARKET', 'AFTER_HOURS'],
  })
  marketStatus: string;
}

export class OrderDto {
  @ApiProperty({
    description: 'Order ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User ID who placed the order',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  userId: string;

  @ApiProperty({
    description: 'Security information',
    type: 'object',
    additionalProperties: true,
  })
  security: {
    id: string;
    name: string;
    code: string;
    type: string;
  };

  @ApiProperty({
    description: 'Order type',
    example: 'BUY',
    enum: ['BUY', 'SELL'],
  })
  type: string;

  @ApiProperty({
    description: 'Order amount in GHS',
    example: 10000,
  })
  amount: number;

  @ApiProperty({
    description: 'Price type',
    example: 'LIMIT',
    enum: ['MARKET', 'LIMIT'],
  })
  priceType: string;

  @ApiPropertyOptional({
    description: 'Limit price in GHS',
    example: 9950,
  })
  limitPrice?: number;

  @ApiProperty({
    description: 'Order status',
    example: 'PENDING',
    enum: ['PENDING', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED', 'REJECTED'],
  })
  status: string;

  @ApiProperty({
    description: 'Filled amount in GHS',
    example: 7500,
  })
  filledAmount: number;

  @ApiProperty({
    description: 'Remaining amount in GHS',
    example: 2500,
  })
  remainingAmount: number;

  @ApiProperty({
    description: 'Average fill price in GHS',
    example: 9948.75,
  })
  averageFillPrice: number;

  @ApiProperty({
    description: 'Order validity period',
    example: 'DAY',
    enum: ['DAY', 'GTC', 'IOC', 'FOK'],
  })
  validity: string;

  @ApiProperty({
    description: 'Order creation date',
    example: '2025-11-26T10:30:00.000Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiPropertyOptional({
    description: 'Order execution date',
    example: '2025-11-26T11:45:00.000Z',
    format: 'date-time',
  })
  executedAt?: Date;

  @ApiPropertyOptional({
    description: 'Order cancellation date',
    example: '2025-11-26T14:20:00.000Z',
    format: 'date-time',
  })
  cancelledAt?: Date;

  @ApiProperty({
    description: 'Order reference number',
    example: 'ORD-2025-0001234',
  })
  reference: string;
}

export class TradeDto {
  @ApiProperty({
    description: 'Trade ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Order ID that executed this trade',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  orderId: string;

  @ApiProperty({
    description: 'Security information',
    type: 'object',
    additionalProperties: true,
  })
  security: {
    id: string;
    name: string;
    code: string;
    type: string;
  };

  @ApiProperty({
    description: 'Trade type',
    example: 'BUY',
    enum: ['BUY', 'SELL'],
  })
  type: string;

  @ApiProperty({
    description: 'Trade amount in GHS',
    example: 7500,
  })
  amount: number;

  @ApiProperty({
    description: 'Trade price in GHS',
    example: 9948.75,
  })
  price: number;

  @ApiProperty({
    description: 'Trade value in GHS',
    example: 7461.56,
  })
  value: number;

  @ApiProperty({
    description: 'Trade commission in GHS',
    example: 7.46,
  })
  commission: number;

  @ApiProperty({
    description: 'Net trade value in GHS',
    example: 7454.10,
  })
  netValue: number;

  @ApiProperty({
    description: 'Counterparty information',
    example: 'Ghana Commercial Bank',
  })
  counterparty: string;

  @ApiProperty({
    description: 'Trade execution time',
    example: '2025-11-26T11:45:30.000Z',
    format: 'date-time',
  })
  executedAt: Date;

  @ApiProperty({
    description: 'Trade reference number',
    example: 'TRD-2025-0000567',
  })
  reference: string;

  @ApiProperty({
    description: 'Settlement date',
    example: '2025-11-28T00:00:00.000Z',
    format: 'date-time',
  })
  settlementDate: Date;
}

// Response DTOs
export class CreateOrderResponseDto {
  @ApiProperty({
    description: 'Order creation success message',
    example: 'Order placed successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Created order information',
    type: OrderDto,
  })
  order: OrderDto;

  @ApiProperty({
    description: 'Order reference number',
    example: 'ORD-2025-0001234',
  })
  reference: string;

  @ApiProperty({
    description: 'Estimated execution time',
    example: '2025-11-26T11:30:00.000Z',
    format: 'date-time',
  })
  estimatedExecutionTime?: Date;
}

export class OrderListResponseDto {
  @ApiProperty({
    description: 'List of orders',
    type: [OrderDto],
  })
  orders: OrderDto[];

  @ApiProperty({
    description: 'Total number of orders',
    example: 25,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 2,
  })
  totalPages: number;
}

export class TradeListResponseDto {
  @ApiProperty({
    description: 'List of trades',
    type: [TradeDto],
  })
  trades: TradeDto[];

  @ApiProperty({
    description: 'Total number of trades',
    example: 150,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 8,
  })
  totalPages: number;
}

export class MarketDataResponseDto {
  @ApiProperty({
    description: 'Available securities with market data',
    type: [SecurityMarketDataDto],
  })
  securities: SecurityMarketDataDto[];

  @ApiProperty({
    description: 'Market status',
    example: 'OPEN',
    enum: ['OPEN', 'CLOSED', 'PRE_MARKET', 'AFTER_HOURS'],
  })
  marketStatus: string;

  @ApiProperty({
    description: 'Market session',
    example: 'REGULAR',
    enum: ['PRE_MARKET', 'REGULAR', 'AFTER_HOURS'],
  })
  session: string;

  @ApiProperty({
    description: 'Market open time',
    example: '2025-11-26T09:00:00.000Z',
    format: 'date-time',
  })
  marketOpen: Date;

  @ApiProperty({
    description: 'Market close time',
    example: '2025-11-26T15:00:00.000Z',
    format: 'date-time',
  })
  marketClose: Date;

  @ApiProperty({
    description: 'Last update time',
    example: '2025-11-26T15:30:00.000Z',
    format: 'date-time',
  })
  lastUpdate: Date;
}

// Query DTOs
export class GetOrdersQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by security ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsString()
  securityId?: string;

  @ApiPropertyOptional({
    description: 'Filter by order type',
    example: 'BUY',
    enum: ['BUY', 'SELL'],
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    description: 'Filter by order status',
    example: 'FILLED',
    enum: ['PENDING', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED', 'REJECTED'],
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description: 'Filter by start date',
    example: '2025-11-01T00:00:00.000Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({
    description: 'Filter by end date',
    example: '2025-11-30T23:59:59.999Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({
    description: 'Sort by field',
    example: 'createdAt',
    enum: ['createdAt', 'executedAt', 'amount', 'status'],
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'desc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: string = 'desc';

  @ApiPropertyOptional({
    description: 'Page number (default: 1)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page (default: 20)',
    example: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class GetTradesQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by security ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsString()
  securityId?: string;

  @ApiPropertyOptional({
    description: 'Filter by trade type',
    example: 'BUY',
    enum: ['BUY', 'SELL'],
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    description: 'Filter by start date',
    example: '2025-11-01T00:00:00.000Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({
    description: 'Filter by end date',
    example: '2025-11-30T23:59:59.999Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({
    description: 'Sort by field',
    example: 'executedAt',
    enum: ['executedAt', 'amount', 'price', 'value'],
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'executedAt';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'desc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: string = 'desc';

  @ApiPropertyOptional({
    description: 'Page number (default: 1)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page (default: 20)',
    example: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class CancelOrderDto {
  @ApiProperty({
    description: 'Cancellation reason',
    example: 'Market conditions changed',
  })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
