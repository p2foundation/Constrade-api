import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MarketDataService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get current price for a security
   */
  async getCurrentPrice(securityId: string): Promise<number> {
    const marketData = await this.prisma.marketData.findFirst({
      where: { securityId },
      orderBy: { date: 'desc' },
    });

    if (!marketData) {
      throw new NotFoundException('Market data not found for this security');
    }

    return marketData.lastPrice;
  }

  /**
   * Get market data for a specific date
   */
  async getMarketData(securityId: string, date?: Date) {
    const targetDate = date || new Date();
    targetDate.setHours(0, 0, 0, 0);

    const marketData = await this.prisma.marketData.findUnique({
      where: {
        securityId_date: {
          securityId,
          date: targetDate,
        },
      },
      include: {
        security: true,
      },
    });

    if (!marketData) {
      // Return latest available data
      return this.prisma.marketData.findFirst({
        where: { securityId },
        orderBy: { date: 'desc' },
        include: {
          security: true,
        },
      });
    }

    return marketData;
  }

  /**
   * Get historical market data
   */
  async getHistoricalData(securityId: string, from: Date, to: Date) {
    const data = await this.prisma.marketData.findMany({
      where: {
        securityId,
        date: {
          gte: from,
          lte: to,
        },
      },
      orderBy: {
        date: 'asc',
      },
      include: {
        security: true,
      },
    });

    return data;
  }

  /**
   * Get orderbook for a security
   */
  async getOrderBook(securityId: string) {
    // Get aggregated orderbook
    const buyOrders = await this.prisma.orderBook.findMany({
      where: {
        securityId,
        side: 'BUY',
      },
      orderBy: {
        price: 'desc',
      },
      take: 10, // Top 10 bid levels
    });

    const sellOrders = await this.prisma.orderBook.findMany({
      where: {
        securityId,
        side: 'SELL',
      },
      orderBy: {
        price: 'asc',
      },
      take: 10, // Top 10 ask levels
    });

    // Get best bid and ask
    const bestBid = buyOrders[0]?.price || null;
    const bestAsk = sellOrders[0]?.price || null;
    const spread = bestBid && bestAsk ? bestAsk - bestBid : null;

    return {
      securityId,
      bids: buyOrders,
      asks: sellOrders,
      bestBid,
      bestAsk,
      spread,
      timestamp: new Date(),
    };
  }

  /**
   * Get yield curve data
   */
  async getYieldCurve() {
    // Get latest market data for all active securities
    const securities = await this.prisma.security.findMany({
      where: { isActive: true },
      include: {
        marketData: {
          orderBy: { date: 'desc' },
          take: 1,
        },
      },
    });

    // Calculate yield curve points
    const yieldCurve = securities
      .filter((s) => s.marketData.length > 0 && s.marketData[0].ytm)
      .map((s) => {
        const daysToMaturity = Math.floor(
          (s.maturityDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
        );

        return {
          securityId: s.id,
          securityCode: s.code,
          securityName: s.name,
          tenor: daysToMaturity,
          ytm: s.marketData[0].ytm,
          price: s.marketData[0].lastPrice,
          maturityDate: s.maturityDate,
        };
      })
      .sort((a, b) => a.tenor - b.tenor);

    return yieldCurve;
  }

  /**
   * Get market statistics for a date
   */
  async getMarketStatistics(date?: Date) {
    const targetDate = date || new Date();
    targetDate.setHours(0, 0, 0, 0);

    const marketData = await this.prisma.marketData.findMany({
      where: { date: targetDate },
      include: {
        security: true,
      },
    });

    const totalVolume = marketData.reduce((sum, d) => sum + d.volume, 0);
    const totalValue = marketData.reduce((sum, d) => sum + d.value, 0);
    const totalTrades = marketData.reduce((sum, d) => sum + d.trades, 0);

    // Calculate market breadth
    const advancers = marketData.filter((d) => (d.change || 0) > 0).length;
    const decliners = marketData.filter((d) => (d.change || 0) < 0).length;
    const unchanged = marketData.filter((d) => (d.change || 0) === 0).length;

    // Top gainers and losers
    const topGainers = [...marketData]
      .sort((a, b) => (b.changePercent || 0) - (a.changePercent || 0))
      .slice(0, 5);

    const topLosers = [...marketData]
      .sort((a, b) => (a.changePercent || 0) - (b.changePercent || 0))
      .slice(0, 5);

    // Most active by volume
    const mostActive = [...marketData].sort((a, b) => b.volume - a.volume).slice(0, 5);

    return {
      date: targetDate,
      summary: {
        totalVolume,
        totalValue,
        totalTrades,
        averagePrice: totalVolume > 0 ? totalValue / totalVolume : 0,
        securitiesTraded: marketData.length,
      },
      breadth: {
        advancers,
        decliners,
        unchanged,
        advanceDeclineRatio: decliners > 0 ? advancers / decliners : advancers,
      },
      topGainers,
      topLosers,
      mostActive,
    };
  }

  /**
   * Get recent trades for a security
   */
  async getRecentTrades(securityId: string, limit: number = 20) {
    const trades = await this.prisma.trade.findMany({
      where: {
        securityId,
        status: 'EXECUTED',
      },
      orderBy: {
        tradeDate: 'desc',
      },
      take: limit,
      select: {
        id: true,
        tradeNumber: true,
        quantity: true,
        price: true,
        amount: true,
        tradeDate: true,
      },
    });

    return trades;
  }

  /**
   * Calculate VWAP (Volume Weighted Average Price) for a security
   */
  async calculateVWAP(securityId: string, date?: Date): Promise<number> {
    const targetDate = date || new Date();
    targetDate.setHours(0, 0, 0, 0);

    const marketData = await this.prisma.marketData.findUnique({
      where: {
        securityId_date: {
          securityId,
          date: targetDate,
        },
      },
    });

    return marketData?.vwap || 0;
  }

  /**
   * Calculate YTM (Yield to Maturity) for a bond
   */
  async calculateYTM(securityId: string): Promise<number> {
    const security = await this.prisma.security.findUnique({
      where: { id: securityId },
      include: {
        marketData: {
          orderBy: { date: 'desc' },
          take: 1,
        },
      },
    });

    if (!security || security.marketData.length === 0) {
      return 0;
    }

    // Return stored YTM if available
    if (security.marketData[0].ytm) {
      return security.marketData[0].ytm;
    }

    // Simplified YTM calculation
    // In production, use proper bond pricing formulas
    const currentPrice = security.marketData[0].lastPrice;
    const faceValue = security.faceValue;
    const couponRate = security.couponRate || 0;
    const yearsToMaturity =
      (security.maturityDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 365);

    // Approximate YTM formula
    const annualCoupon = faceValue * couponRate;
    const ytm =
      (annualCoupon + (faceValue - currentPrice) / yearsToMaturity) /
      ((faceValue + currentPrice) / 2);

    return ytm * 100; // Return as percentage
  }

  /**
   * Get security price history (for charts)
   */
  async getPriceHistory(securityId: string, days: number = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const data = await this.prisma.marketData.findMany({
      where: {
        securityId,
        date: {
          gte: fromDate,
        },
      },
      orderBy: {
        date: 'asc',
      },
      select: {
        date: true,
        openPrice: true,
        highPrice: true,
        lowPrice: true,
        closePrice: true,
        volume: true,
      },
    });

    return data;
  }
}
