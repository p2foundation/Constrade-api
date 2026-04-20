import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MarketDataService } from './market-data.service';

@ApiTags('Market Data')
@Controller('market-data')
export class MarketDataController {
  constructor(private readonly marketDataService: MarketDataService) {}

  @Get(':securityId/price')
  @ApiOperation({ summary: 'Get current price', description: 'Get the current price for a security' })
  async getCurrentPrice(@Param('securityId') securityId: string) {
    const price = await this.marketDataService.getCurrentPrice(securityId);
    return { securityId, price, timestamp: new Date() };
  }

  @Get(':securityId')
  @ApiOperation({ summary: 'Get market data', description: 'Get market data for a security on a specific date' })
  async getMarketData(
    @Param('securityId') securityId: string,
    @Query('date') date?: string,
  ) {
    const targetDate = date ? new Date(date) : undefined;
    return this.marketDataService.getMarketData(securityId, targetDate);
  }

  @Get(':securityId/history')
  @ApiOperation({ summary: 'Get historical data', description: 'Get historical market data for a date range' })
  async getHistoricalData(
    @Param('securityId') securityId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    return this.marketDataService.getHistoricalData(securityId, fromDate, toDate);
  }

  @Get(':securityId/orderbook')
  @ApiOperation({ summary: 'Get order book', description: 'Get the current order book (bids/asks) for a security' })
  async getOrderBook(@Param('securityId') securityId: string) {
    return this.marketDataService.getOrderBook(securityId);
  }

  @Get(':securityId/trades')
  @ApiOperation({ summary: 'Get recent trades', description: 'Get recent trades for a security' })
  async getRecentTrades(
    @Param('securityId') securityId: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.marketDataService.getRecentTrades(securityId, limitNum);
  }

  @Get(':securityId/price-history')
  @ApiOperation({ summary: 'Get price history', description: 'Get price history for charts over a number of days' })
  async getPriceHistory(
    @Param('securityId') securityId: string,
    @Query('days') days?: string,
  ) {
    const daysNum = days ? parseInt(days, 10) : 30;
    return this.marketDataService.getPriceHistory(securityId, daysNum);
  }

  @Get('yield-curve')
  @ApiOperation({ summary: 'Get yield curve', description: 'Get the current government securities yield curve' })
  async getYieldCurve() {
    return this.marketDataService.getYieldCurve();
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get market statistics', description: 'Get overall market statistics for a date' })
  async getMarketStatistics(@Query('date') date?: string) {
    const targetDate = date ? new Date(date) : undefined;
    return this.marketDataService.getMarketStatistics(targetDate);
  }

  @Get(':securityId/vwap')
  @ApiOperation({ summary: 'Calculate VWAP', description: 'Calculate Volume Weighted Average Price for a security' })
  async calculateVWAP(
    @Param('securityId') securityId: string,
    @Query('date') date?: string,
  ) {
    const targetDate = date ? new Date(date) : undefined;
    const vwap = await this.marketDataService.calculateVWAP(securityId, targetDate);
    return { securityId, vwap, date: targetDate || new Date() };
  }

  @Get(':securityId/ytm')
  @ApiOperation({ summary: 'Calculate YTM', description: 'Calculate Yield to Maturity for a bond security' })
  async calculateYTM(@Param('securityId') securityId: string) {
    const ytm = await this.marketDataService.calculateYTM(securityId);
    return { securityId, ytm };
  }
}
