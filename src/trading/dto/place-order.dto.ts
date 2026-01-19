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
  @IsNotEmpty()
  @IsString()
  securityId: string;

  @IsNotEmpty()
  @IsEnum(OrderSide)
  side: OrderSide;

  @IsNotEmpty()
  @IsEnum(OrderType)
  type: OrderType;

  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  quantity: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number; // Required for LIMIT orders

  @IsOptional()
  @IsNumber()
  @Min(0)
  stopPrice?: number; // Required for STOP orders

  @IsOptional()
  @IsEnum(TimeInForce)
  timeInForce?: TimeInForce = TimeInForce.GTC;

  @IsOptional()
  @IsString()
  clientReference?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
