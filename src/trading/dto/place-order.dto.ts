import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export enum OrderSide {
  BUY = 'BUY',
  SELL = 'SELL',
}

export enum OrderType {
  MARKET = 'MARKET',
  LIMIT = 'LIMIT',
  STOP_LOSS = 'STOP_LOSS',
  STOP_LIMIT = 'STOP_LIMIT',
}

export enum TimeInForce {
  GTC = 'GTC', // Good Till Cancel
  DAY = 'DAY', // Day Order
  IOC = 'IOC', // Immediate or Cancel
  FOK = 'FOK', // Fill or Kill
}

export class PlaceOrderDto {
  @ApiProperty({ description: 'Security ID to trade', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsNotEmpty()
  @IsString()
  securityId: string;

  @ApiProperty({ description: 'Order side', example: 'BUY', enum: OrderSide })
  @IsNotEmpty()
  @IsEnum(OrderSide)
  side: OrderSide;

  @ApiProperty({ description: 'Order type', example: 'LIMIT', enum: OrderType })
  @IsNotEmpty()
  @IsEnum(OrderType)
  type: OrderType;

  @ApiProperty({ description: 'Quantity to trade', example: 1000, minimum: 0.01 })
  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  quantity: number;

  @ApiPropertyOptional({ description: 'Limit price in GHS (required for LIMIT orders)', example: 9950, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number; // Required for LIMIT orders

  @ApiPropertyOptional({ description: 'Stop price in GHS (required for STOP orders)', example: 9900, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stopPrice?: number; // Required for STOP orders

  @ApiPropertyOptional({ description: 'Time in force', example: 'GTC', enum: TimeInForce, default: 'GTC' })
  @IsOptional()
  @IsEnum(TimeInForce)
  timeInForce?: TimeInForce = TimeInForce.GTC;

  @ApiPropertyOptional({ description: 'Client reference for tracking', example: 'MY-ORDER-001' })
  @IsOptional()
  @IsString()
  clientReference?: string;

  @ApiPropertyOptional({ description: 'Order notes', example: 'Secondary market purchase for portfolio diversification' })
  @IsOptional()
  @IsString()
  notes?: string;
}
