import { Injectable, BadRequestException, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PlaceOrderDto, OrderSide, OrderType } from './dto/place-order.dto';
import { ModifyOrderDto } from './dto/modify-order.dto';
import { MatchingEngineService } from './matching-engine.service';
import { PositionService } from './position.service';

@Injectable()
export class TradingService {
  private readonly logger = new Logger(TradingService.name);

  constructor(
    private prisma: PrismaService,
    private matchingEngine: MatchingEngineService,
    private positionService: PositionService,
  ) {}

  /**
   * Place a new order
   */
  async placeOrder(userId: string, dto: PlaceOrderDto) {
    this.logger.log(
      `Place order request | userId=${userId} side=${dto.side} type=${dto.type} securityId=${dto.securityId} qty=${dto.quantity} price=${dto.price ?? 'MKT'}`,
    );

    // 1. Validate user and security
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      this.logger.warn(`Place order failed – user not found | userId=${userId}`);
      throw new NotFoundException('User not found');
    }

    // Check KYC verification
    if (!user.isKycVerified) {
      this.logger.warn(`Place order blocked – KYC not verified | userId=${userId}`);
      throw new ForbiddenException('KYC verification required to trade');
    }

    // Check CSD account status
    if (user.csdAccountStatus !== 'ACTIVE') {
      this.logger.warn(`Place order blocked – CSD account not active | userId=${userId} csdStatus=${user.csdAccountStatus}`);
      throw new ForbiddenException('Active CSD account required to trade');
    }

    const security = await this.prisma.security.findUnique({
      where: { id: dto.securityId },
    });

    if (!security) {
      this.logger.warn(`Place order failed – security not found | securityId=${dto.securityId}`);
      throw new NotFoundException('Security not found');
    }

    if (!security.isActive) {
      this.logger.warn(`Place order blocked – inactive security | securityId=${dto.securityId}`);
      throw new BadRequestException('Security is not available for trading');
    }

    // 2. Validate order parameters
    this.validateOrderParams(dto);

    // 3. Check trading hours (Ghana market: 10:00 AM - 3:00 PM GMT)
    this.checkTradingHours();

    // 4. For BUY orders, check funds availability
    if (dto.side === OrderSide.BUY) {
      await this.checkFundsAvailability(userId, dto);
    }

    // 5. For SELL orders, check position availability
    if (dto.side === OrderSide.SELL) {
      await this.checkPositionAvailability(userId, dto.securityId, dto.quantity);
    }

    // 6. Generate order number
    const orderNumber = await this.generateOrderNumber();

    // 7. Calculate remaining quantity
    const remainingQuantity = dto.quantity;

    // 8. Create order
    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        userId,
        securityId: dto.securityId,
        side: dto.side,
        type: dto.type,
        quantity: dto.quantity,
        price: dto.price,
        stopPrice: dto.stopPrice,
        remainingQuantity,
        timeInForce: dto.timeInForce || 'GTC',
        clientReference: dto.clientReference,
        notes: dto.notes,
        status: 'PENDING',
        placedAt: new Date(),
      },
      include: {
        security: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    // 9. Lock position for SELL orders
    if (dto.side === OrderSide.SELL) {
      await this.positionService.lockPosition(userId, dto.securityId, dto.quantity);
    }

    // 10. Update order status to OPEN
    await this.prisma.order.update({
      where: { id: order.id },
      data: { status: 'OPEN' },
    });

    this.logger.log(
      `Order created and opened | orderId=${order.id} orderNumber=${orderNumber} userId=${userId} side=${dto.side} qty=${dto.quantity}`,
    );

    // 11. Try to match the order
    try {
      const trades = await this.matchingEngine.matchOrder(order);
      
      // If order is fully filled, update status
      if (order.remainingQuantity === 0) {
        await this.prisma.order.update({
          where: { id: order.id },
          data: {
            status: 'FILLED',
            filledAt: new Date(),
          },
        });
      } else if (order.filledQuantity > 0) {
        await this.prisma.order.update({
          where: { id: order.id },
          data: { status: 'PARTIALLY_FILLED' },
        });
      }

      this.logger.log(
        `Order processing completed | orderId=${order.id} trades=${trades.length}`,
      );
      return { order, trades };
    } catch (error) {
      // If matching fails, keep order in orderbook
      return { order, trades: [] };
    }
  }

  /**
   * Cancel an order
   */
  async cancelOrder(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { security: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own orders');
    }

    if (!['OPEN', 'PARTIALLY_FILLED'].includes(order.status)) {
      throw new BadRequestException('Order cannot be cancelled');
    }

    // Unlock position for SELL orders
    if (order.side === 'SELL' && order.remainingQuantity > 0) {
      await this.positionService.unlockPosition(
        userId,
        order.securityId,
        order.remainingQuantity,
      );
    }

    // Update order status
    const cancelledOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
      include: {
        security: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return cancelledOrder;
  }

  /**
   * Modify an order
   */
  async modifyOrder(userId: string, orderId: string, dto: ModifyOrderDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('You can only modify your own orders');
    }

    if (!['OPEN', 'PARTIALLY_FILLED'].includes(order.status)) {
      throw new BadRequestException('Order cannot be modified');
    }

    // Only LIMIT orders can be modified
    if (order.type !== 'LIMIT') {
      throw new BadRequestException('Only limit orders can be modified');
    }

    // Calculate new remaining quantity if quantity changed
    let newRemainingQuantity = order.remainingQuantity;
    if (dto.quantity && dto.quantity !== order.quantity) {
      const filledQuantity = order.quantity - order.remainingQuantity;
      newRemainingQuantity = dto.quantity - filledQuantity;

      if (newRemainingQuantity < 0) {
        throw new BadRequestException('New quantity cannot be less than filled quantity');
      }

      // Adjust locked position for SELL orders
      if (order.side === 'SELL') {
        const quantityDiff = newRemainingQuantity - order.remainingQuantity;
        if (quantityDiff > 0) {
          await this.positionService.lockPosition(userId, order.securityId, quantityDiff);
        } else if (quantityDiff < 0) {
          await this.positionService.unlockPosition(userId, order.securityId, Math.abs(quantityDiff));
        }
      }
    }

    // Update order
    const updatedOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        quantity: dto.quantity || order.quantity,
        price: dto.price !== undefined ? dto.price : order.price,
        stopPrice: dto.stopPrice !== undefined ? dto.stopPrice : order.stopPrice,
        remainingQuantity: newRemainingQuantity,
      },
      include: {
        security: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return updatedOrder;
  }

  /**
   * Get user orders
   */
  async getOrders(userId: string, filters?: {
    status?: string;
    securityId?: string;
    side?: string;
    from?: Date;
    to?: Date;
  }) {
    const where: any = { userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.securityId) {
      where.securityId = filters.securityId;
    }

    if (filters?.side) {
      where.side = filters.side;
    }

    if (filters?.from || filters?.to) {
      where.placedAt = {};
      if (filters.from) {
        where.placedAt.gte = filters.from;
      }
      if (filters.to) {
        where.placedAt.lte = filters.to;
      }
    }

    const orders = await this.prisma.order.findMany({
      where,
      include: {
        security: true,
      },
      orderBy: {
        placedAt: 'desc',
      },
    });

    return orders;
  }

  /**
   * Get order details
   */
  async getOrderDetails(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        security: true,
        buyTrades: {
          include: {
            security: true,
          },
        },
        sellTrades: {
          include: {
            security: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return order;
  }

  /**
   * Get user trades
   */
  async getTrades(userId: string, filters?: {
    securityId?: string;
    from?: Date;
    to?: Date;
  }) {
    const where: any = {
      OR: [
        { buyerId: userId },
        { sellerId: userId },
      ],
    };

    if (filters?.securityId) {
      where.securityId = filters.securityId;
    }

    if (filters?.from || filters?.to) {
      where.tradeDate = {};
      if (filters.from) {
        where.tradeDate.gte = filters.from;
      }
      if (filters.to) {
        where.tradeDate.lte = filters.to;
      }
    }

    const trades = await this.prisma.trade.findMany({
      where,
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
      orderBy: {
        tradeDate: 'desc',
      },
    });

    return trades;
  }

  /**
   * Get trade details
   */
  async getTradeDetails(userId: string, tradeId: string) {
    const trade = await this.prisma.trade.findUnique({
      where: { id: tradeId },
      include: {
        security: true,
        buyOrder: true,
        sellOrder: true,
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

    if (!trade) {
      throw new NotFoundException('Trade not found');
    }

    if (trade.buyerId !== userId && trade.sellerId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return trade;
  }

  // ============================================================================
  // PRIVATE HELPER METHODS
  // ============================================================================

  private validateOrderParams(dto: PlaceOrderDto) {
    // LIMIT orders must have a price
    if (dto.type === OrderType.LIMIT && !dto.price) {
      throw new BadRequestException('Limit orders must specify a price');
    }

    // STOP orders must have a stop price
    if ((dto.type === OrderType.STOP_LOSS || dto.type === OrderType.STOP_LIMIT) && !dto.stopPrice) {
      throw new BadRequestException('Stop orders must specify a stop price');
    }

    // STOP_LIMIT orders must have both price and stop price
    if (dto.type === OrderType.STOP_LIMIT && (!dto.price || !dto.stopPrice)) {
      throw new BadRequestException('Stop-limit orders must specify both price and stop price');
    }

    // MARKET orders should not have a price
    if (dto.type === OrderType.MARKET && dto.price) {
      throw new BadRequestException('Market orders should not specify a price');
    }
  }

  private checkTradingHours() {
    if (process.env.ALLOW_AFTER_HOURS_TRADING === '1') {
      return;
    }

    const now = new Date();
    const hour = now.getUTCHours();
    
    // Ghana market hours: 10:00 AM - 3:00 PM GMT (10-15)
    if (hour < 10 || hour >= 15) {
      throw new BadRequestException('Trading is only allowed between 10:00 AM and 3:00 PM GMT');
    }

    // Check if it's a weekend
    const day = now.getUTCDay();
    if (day === 0 || day === 6) {
      throw new BadRequestException('Trading is not allowed on weekends');
    }
  }

  private async checkFundsAvailability(userId: string, dto: PlaceOrderDto) {
    // For MARKET orders, estimate required funds based on last price
    // For LIMIT orders, use the specified price
    let estimatedPrice = dto.price;

    if (dto.type === OrderType.MARKET) {
      const marketData = await this.prisma.marketData.findFirst({
        where: { securityId: dto.securityId },
        orderBy: { date: 'desc' },
      });

      if (!marketData) {
        throw new BadRequestException('Unable to determine market price');
      }

      estimatedPrice = marketData.lastPrice;
    }

    const estimatedAmount = dto.quantity * estimatedPrice!;
    
    // Add estimated fees (0.48% total)
    const estimatedFees = estimatedAmount * 0.0048;
    const totalRequired = estimatedAmount + estimatedFees;

    // Check user's available funds
    // TODO: Implement actual funds checking logic
    // For now, we'll assume funds are available
  }

  private async checkPositionAvailability(userId: string, securityId: string, quantity: number) {
    const position = await this.prisma.position.findUnique({
      where: {
        userId_securityId: {
          userId,
          securityId,
        },
      },
    });

    if (!position) {
      throw new BadRequestException('You do not own this security');
    }

    if (position.availableQuantity < quantity) {
      throw new BadRequestException(
        `Insufficient available quantity. Available: ${position.availableQuantity}, Required: ${quantity}`,
      );
    }
  }

  private async generateOrderNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.order.count({
      where: {
        orderNumber: {
          startsWith: `ORD-${year}-`,
        },
      },
    });

    const orderNumber = `ORD-${year}-${String(count + 1).padStart(6, '0')}`;
    return orderNumber;
  }
}
