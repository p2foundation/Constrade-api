import { Controller, Get, Param, Query } from '@nestjs/common';
import { MarketDataService } from './market-data.service';

@Controller('market-data')
export class MarketDataController {
  constructor(private readonly marketDataService: MarketDataService) {}

  /**
   * Get current price for a security
   * GET /api/v1/market-data/:securityId/price
   */
  @Get(':securityId/price')
  async getCurrentPrice(@Param('securityId') securityId: string) {
    const price = await this.marketDataService.getCurrentPrice(securityId);
    return { securityId, price, timestamp: new Date() };
  }

  /**
   * Get market data for a security
   * GET /api/v1/market-data/:securityId?date=2025-01-15
   */
  @Get(':securityId')
  async getMarketData(
    @Param('securityId') securityId: string,
    @Query('date') date?: string,
  ) {
    const targetDate = date ? new Date(date) : undefined;
    return this.marketDataService.getMarketData(securityId, targetDate);
  }

  /**
   * Get historical market data
   * GET /api/v1/market-data/:securityId/history?from=2025-01-01&to=2025-01-31
   */
  @Get(':securityId/history')
  async getHistoricalData(
    @Param('securityId') securityId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    return this.marketDataService.getHistoricalData(securityId, fromDate, toDate);
  }

  /**
   * Get orderbook for a security
   * GET /api/v1/market-data/:securityId/orderbook
   */
  @Get(':securityId/orderbook')
  async getOrderBook(@Param('securityId') securityId: string) {
    return this.marketDataService.getOrderBook(securityId);
  }

  /**
   * Get recent trades for a security
   * GET /api/v1/market-data/:securityId/trades?limit=20
   */
  @Get(':securityId/trades')
  async getRecentTrades(
    @Param('securityId') securityId: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.marketDataService.getRecentTrades(securityId, limitNum);
  }

  /**
   * Get price history for charts
   * GET /api/v1/market-data/:securityId/price-history?days=30
   */
  @Get(':securityId/price-history')
  async getPriceHistory(
    @Param('securityId') securityId: string,
    @Query('days') days?: string,
  ) {
    const daysNum = days ? parseInt(days, 10) : 30;
    return this.marketDataService.getPriceHistory(securityId, daysNum);
  }

  /**
   * Get yield curve
   * GET /api/v1/market-data/yield-curve
   */
  @Get('yield-curve')
  async getYieldCurve() {
    return this.marketDataService.getYieldCurve();
  }

  /**
   * Get market statistics
   * GET /api/v1/market-data/statistics?date=2025-01-15
   */
  @Get('statistics')
  async getMarketStatistics(@Query('date') date?: string) {
    const targetDate = date ? new Date(date) : undefined;
    return this.marketDataService.getMarketStatistics(targetDate);
  }

  /**
   * Calculate VWAP for a security
   * GET /api/v1/market-data/:securityId/vwap?date=2025-01-15
   */
  @Get(':securityId/vwap')
  async calculateVWAP(
    @Param('securityId') securityId: string,
    @Query('date') date?: string,
  ) {
    const targetDate = date ? new Date(date) : undefined;
    const vwap = await this.marketDataService.calculateVWAP(securityId, targetDate);
    return { securityId, vwap, date: targetDate || new Date() };
  }

  /**
   * Calculate YTM for a security
   * GET /api/v1/market-data/:securityId/ytm
   */
  @Get(':securityId/ytm')
  async calculateYTM(@Param('securityId') securityId: string) {
    const ytm = await this.marketDataService.calculateYTM(securityId);
    return { securityId, ytm };
  }
}
