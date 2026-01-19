import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ContractsService } from '../admin/contracts/contracts.service';

interface FeeBreakdown {
  commission: number;
  stampDuty: number;
  secFee: number;
  gseFee: number;
  totalFees: number;
}

@Injectable()
export class MatchingEngineService {
  private readonly logger = new Logger(MatchingEngineService.name);

  // Ghana fee structure
  private readonly FEE_RATES = {
    commission: 0.0025, // 0.25% broker commission
    stampDuty: 0.0015, // 0.15% stamp duty
    secFee: 0.0005, // 0.05% SEC fee
    gseFee: 0.0003, // 0.03% GSE fee
  };

  constructor(
    private prisma: PrismaService,
    private contractsService: ContractsService,
  ) {}

  /**
   * Match an order against the orderbook
   * Returns array of executed trades
   */
  async matchOrder(order: any): Promise<any[]> {
    this.logger.log(
      `Matching order | orderId=${order.id} orderNumber=${order.orderNumber} side=${order.side} qty=${order.quantity} price=${order.price || 'MARKET'}`,
    );

    const trades: any[] = [];

    try {
      // Route to appropriate matching logic based on order type
      switch (order.type) {
        case 'MARKET':
          return await this.executeMarketOrder(order);
        case 'LIMIT':
          return await this.executeLimitOrder(order);
        case 'STOP_LOSS':
        case 'STOP_LIMIT':
          // Stop orders are triggered when stop price is reached
          // For now, we'll just place them in the orderbook
          return [];
        default:
          this.logger.warn(`Unknown order type: ${order.type}`);
          return [];
      }
    } catch (error) {
      this.logger.error(`Error matching order ${order.orderNumber}:`, error);
      throw error;
    }
  }

  /**
   * Execute a market order - match at best available price
   */
  async executeMarketOrder(order: any): Promise<any[]> {
    const trades: any[] = [];
    let remainingQuantity = order.quantity;

    // Get opposite side orders sorted by price-time priority
    const oppositeOrders = await this.getOppositeOrders(order);

    for (const oppositeOrder of oppositeOrders) {
      if (remainingQuantity <= 0) break;

      // Skip orders without price (shouldn't happen for limit orders)
      if (!oppositeOrder.price) continue;

      const matchQuantity = Math.min(remainingQuantity, oppositeOrder.remainingQuantity);
      const matchPrice = oppositeOrder.price;

      // Create trade
      const trade = await this.createTrade(order, oppositeOrder, matchQuantity, matchPrice);
      trades.push(trade);

      // Update quantities
      remainingQuantity -= matchQuantity;
      await this.updateOrderQuantities(order, oppositeOrder, matchQuantity);
    }

    return trades;
  }

  /**
   * Execute a limit order - match only if price is acceptable
   */
  async executeLimitOrder(order: any): Promise<any[]> {
    const trades: any[] = [];
    let remainingQuantity = order.remainingQuantity;

    // Get opposite side orders that cross the price
    const oppositeOrders = await this.getOppositeOrders(order);

    for (const oppositeOrder of oppositeOrders) {
      if (remainingQuantity <= 0) break;

      // Skip orders without price
      if (!oppositeOrder.price) continue;

      // Check if prices cross
      const pricesCross = order.side === 'BUY'
        ? order.price >= oppositeOrder.price
        : order.price <= oppositeOrder.price;

      if (!pricesCross) break; // No more matches possible

      const matchQuantity = Math.min(remainingQuantity, oppositeOrder.remainingQuantity);
      const matchPrice = oppositeOrder.price; // Price-time priority: use existing order's price

      // Create trade
      const trade = await this.createTrade(order, oppositeOrder, matchQuantity, matchPrice);
      trades.push(trade);

      // Update quantities
      remainingQuantity -= matchQuantity;
      await this.updateOrderQuantities(order, oppositeOrder, matchQuantity);
    }

    return trades;
  }

  /**
   * Get opposite side orders sorted by price-time priority
   */
  private async getOppositeOrders(order: any) {
    const oppositeSide = order.side === 'BUY' ? 'SELL' : 'BUY';

    const orders = await this.prisma.order.findMany({
      where: {
        securityId: order.securityId,
        side: oppositeSide,
        status: {
          in: ['OPEN', 'PARTIALLY_FILLED'],
        },
        remainingQuantity: {
          gt: 0,
        },
      },
      orderBy: [
        // Price priority
        { price: order.side === 'BUY' ? 'asc' : 'desc' },
        // Time priority
        { placedAt: 'asc' },
      ],
    });

    return orders;
  }

  /**
   * Create a trade between two orders
   */
  private async createTrade(buyOrder: any, sellOrder: any, quantity: number, price: number) {
    const amount = quantity * price;
    const fees = this.calculateFees(amount);
    const netAmount = amount + fees.totalFees;

    // Calculate settlement date (T+2)
    const settlementDate = new Date();
    settlementDate.setDate(settlementDate.getDate() + 2);

    // Generate trade number
    const tradeNumber = await this.generateTradeNumber();

    // Determine buyer and seller based on order sides
    const actualBuyOrder = buyOrder.side === 'BUY' ? buyOrder : sellOrder;
    const actualSellOrder = buyOrder.side === 'SELL' ? buyOrder : sellOrder;

    const trade = await this.prisma.trade.create({
      data: {
        tradeNumber,
        buyOrderId: actualBuyOrder.id,
        sellOrderId: actualSellOrder.id,
        securityId: buyOrder.securityId,
        quantity,
        price,
        amount,
        buyerId: actualBuyOrder.userId,
        sellerId: actualSellOrder.userId,
        status: 'EXECUTED',
        settlementDate,
        settlementCycle: 'T+2',
        commission: fees.commission,
        stampDuty: fees.stampDuty,
        secFee: fees.secFee,
        gseFee: fees.gseFee,
        totalFees: fees.totalFees,
        netAmount,
        tradeDate: new Date(),
      },
      include: {
        security: true,
        buyer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        seller: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    this.logger.log(
      `Trade executed: ${tradeNumber} - ${quantity} @ ${price} = ${amount} (Fees: ${fees.totalFees})`,
    );

    // Generate contracts for both buyer and seller
    try {
      await Promise.all([
        this.contractsService.generateTradeContract(trade.id, 'BUY'),
        this.contractsService.generateTradeContract(trade.id, 'SELL'),
      ]);
      this.logger.log(`Trade contracts generated for trade ${trade.id}`);
    } catch (error) {
      this.logger.error(`Failed to generate trade contracts for ${trade.id}:`, error);
      // Don't fail the trade if contract generation fails
    }

    // Update positions
    await this.updatePositions(trade);

    // Update market data
    await this.updateMarketData(trade);

    return trade;
  }

  /**
   * Update order quantities after a match
   */
  private async updateOrderQuantities(order1: any, order2: any, matchedQuantity: number) {
    // Update first order
    const newRemaining1 = order1.remainingQuantity - matchedQuantity;
    const newFilled1 = order1.filledQuantity + matchedQuantity;
    const newStatus1 = newRemaining1 === 0 ? 'FILLED' : 'PARTIALLY_FILLED';

    await this.prisma.order.update({
      where: { id: order1.id },
      data: {
        filledQuantity: newFilled1,
        remainingQuantity: newRemaining1,
        status: newStatus1,
        filledAt: newRemaining1 === 0 ? new Date() : undefined,
        averagePrice: order1.averagePrice
          ? (order1.averagePrice * order1.filledQuantity + order2.price * matchedQuantity) /
            (order1.filledQuantity + matchedQuantity)
          : order2.price,
      },
    });

    // Update second order
    const newRemaining2 = order2.remainingQuantity - matchedQuantity;
    const newFilled2 = order2.filledQuantity + matchedQuantity;
    const newStatus2 = newRemaining2 === 0 ? 'FILLED' : 'PARTIALLY_FILLED';

    await this.prisma.order.update({
      where: { id: order2.id },
      data: {
        filledQuantity: newFilled2,
        remainingQuantity: newRemaining2,
        status: newStatus2,
        filledAt: newRemaining2 === 0 ? new Date() : undefined,
        averagePrice: order2.averagePrice
          ? (order2.averagePrice * order2.filledQuantity + order2.price * matchedQuantity) /
            (order2.filledQuantity + matchedQuantity)
          : order2.price,
      },
    });
  }

  /**
   * Update user positions after a trade
   */
  private async updatePositions(trade: any) {
    // Update buyer's position (increase)
    await this.updatePosition(trade.buyerId, trade.securityId, trade.quantity, trade.price, 'BUY');

    // Update seller's position (decrease)
    await this.updatePosition(trade.sellerId, trade.securityId, -trade.quantity, trade.price, 'SELL');
  }

  private async updatePosition(
    userId: string,
    securityId: string,
    quantityChange: number,
    price: number,
    side: 'BUY' | 'SELL',
  ) {
    const existingPosition = await this.prisma.position.findUnique({
      where: {
        userId_securityId: {
          userId,
          securityId,
        },
      },
    });

    if (side === 'BUY') {
      if (existingPosition) {
        // Update existing position
        const newQuantity = existingPosition.quantity + quantityChange;
        const newTotalCost = existingPosition.totalCost + quantityChange * price;
        const newAverageCost = newTotalCost / newQuantity;

        await this.prisma.position.update({
          where: { id: existingPosition.id },
          data: {
            quantity: newQuantity,
            averageCost: newAverageCost,
            totalCost: newTotalCost,
            availableQuantity: newQuantity,
            lastUpdated: new Date(),
          },
        });
      } else {
        // Create new position
        await this.prisma.position.create({
          data: {
            userId,
            securityId,
            quantity: quantityChange,
            averageCost: price,
            totalCost: quantityChange * price,
            availableQuantity: quantityChange,
            lockedQuantity: 0,
            lastUpdated: new Date(),
          },
        });
      }
    } else {
      // SELL - decrease position
      if (existingPosition) {
        const newQuantity = existingPosition.quantity + quantityChange; // quantityChange is negative
        const realizedPnL = (price - existingPosition.averageCost) * Math.abs(quantityChange);

        await this.prisma.position.update({
          where: { id: existingPosition.id },
          data: {
            quantity: newQuantity,
            availableQuantity: newQuantity,
            lockedQuantity: Math.max(0, existingPosition.lockedQuantity + quantityChange),
            realizedPnL: existingPosition.realizedPnL + realizedPnL,
            lastUpdated: new Date(),
          },
        });
      }
    }
  }

  /**
   * Update market data after a trade
   */
  private async updateMarketData(trade: any) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingData = await this.prisma.marketData.findUnique({
      where: {
        securityId_date: {
          securityId: trade.securityId,
          date: today,
        },
      },
    });

    if (existingData) {
      // Update existing market data
      const newVolume = existingData.volume + trade.quantity;
      const newValue = existingData.value + trade.amount;
      const newTrades = existingData.trades + 1;
      const newVwap = newValue / newVolume;

      await this.prisma.marketData.update({
        where: { id: existingData.id },
        data: {
          lastPrice: trade.price,
          highPrice: Math.max(existingData.highPrice || trade.price, trade.price),
          lowPrice: Math.min(existingData.lowPrice || trade.price, trade.price),
          closePrice: trade.price,
          volume: newVolume,
          value: newValue,
          trades: newTrades,
          vwap: newVwap,
        },
      });
    } else {
      // Create new market data for today
      await this.prisma.marketData.create({
        data: {
          securityId: trade.securityId,
          date: today,
          openPrice: trade.price,
          highPrice: trade.price,
          lowPrice: trade.price,
          closePrice: trade.price,
          lastPrice: trade.price,
          volume: trade.quantity,
          value: trade.amount,
          trades: 1,
          vwap: trade.price,
        },
      });
    }
  }

  /**
   * Calculate trading fees
   */
  calculateFees(amount: number): FeeBreakdown {
    const commission = amount * this.FEE_RATES.commission;
    const stampDuty = amount * this.FEE_RATES.stampDuty;
    const secFee = amount * this.FEE_RATES.secFee;
    const gseFee = amount * this.FEE_RATES.gseFee;
    const totalFees = commission + stampDuty + secFee + gseFee;

    return {
      commission,
      stampDuty,
      secFee,
      gseFee,
      totalFees,
    };
  }

  /**
   * Generate unique trade number
   */
  private async generateTradeNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.trade.count({
      where: {
        tradeNumber: {
          startsWith: `TRD-${year}-`,
        },
      },
    });

    return `TRD-${year}-${String(count + 1).padStart(6, '0')}`;
  }
}
