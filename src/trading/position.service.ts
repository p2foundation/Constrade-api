import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PositionService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get user's position for a specific security
   */
  async getPosition(userId: string, securityId: string) {
    const position = await this.prisma.position.findUnique({
      where: {
        userId_securityId: {
          userId,
          securityId,
        },
      },
      include: {
        security: true,
      },
    });

    if (!position) {
      return null;
    }

    // Update current price and calculate unrealized P&L
    await this.updatePositionMarketValue(position);

    return position;
  }

  /**
   * Get all positions for a user
   */
  async getAllPositions(userId: string) {
    const positions = await this.prisma.position.findMany({
      where: { userId },
      include: {
        security: true,
      },
    });

    // Update market values for all positions
    for (const position of positions) {
      await this.updatePositionMarketValue(position);
    }

    return positions;
  }

  /**
   * Lock position quantity for a pending sell order
   */
  async lockPosition(userId: string, securityId: string, quantity: number) {
    const position = await this.prisma.position.findUnique({
      where: {
        userId_securityId: {
          userId,
          securityId,
        },
      },
    });

    if (!position) {
      throw new NotFoundException('Position not found');
    }

    if (position.availableQuantity < quantity) {
      throw new BadRequestException(
        `Insufficient available quantity. Available: ${position.availableQuantity}, Required: ${quantity}`,
      );
    }

    await this.prisma.position.update({
      where: { id: position.id },
      data: {
        availableQuantity: position.availableQuantity - quantity,
        lockedQuantity: position.lockedQuantity + quantity,
      },
    });
  }

  /**
   * Unlock position quantity (e.g., when order is cancelled)
   */
  async unlockPosition(userId: string, securityId: string, quantity: number) {
    const position = await this.prisma.position.findUnique({
      where: {
        userId_securityId: {
          userId,
          securityId,
        },
      },
    });

    if (!position) {
      throw new NotFoundException('Position not found');
    }

    if (position.lockedQuantity < quantity) {
      throw new BadRequestException(
        `Cannot unlock more than locked quantity. Locked: ${position.lockedQuantity}, Requested: ${quantity}`,
      );
    }

    await this.prisma.position.update({
      where: { id: position.id },
      data: {
        availableQuantity: position.availableQuantity + quantity,
        lockedQuantity: position.lockedQuantity - quantity,
      },
    });
  }

  /**
   * Calculate unrealized P&L for a position
   */
  async calculateUnrealizedPnL(position: any): Promise<number> {
    if (!position.currentPrice) {
      return 0;
    }

    const marketValue = position.quantity * position.currentPrice;
    const unrealizedPnL = marketValue - position.totalCost;

    return unrealizedPnL;
  }

  /**
   * Get total portfolio value for a user
   */
  async getPortfolioValue(userId: string): Promise<number> {
    const positions = await this.getAllPositions(userId);

    const totalValue = positions.reduce((sum, position) => {
      return sum + (position.marketValue || 0);
    }, 0);

    return totalValue;
  }

  /**
   * Check if user can sell specified quantity
   */
  async checkPositionLimits(userId: string, securityId: string, quantity: number): Promise<boolean> {
    const position = await this.getPosition(userId, securityId);

    if (!position) {
      return false;
    }

    return position.availableQuantity >= quantity;
  }

  /**
   * Update position's current market value and unrealized P&L
   */
  private async updatePositionMarketValue(position: any) {
    // Get latest market data
    const marketData = await this.prisma.marketData.findFirst({
      where: { securityId: position.securityId },
      orderBy: { date: 'desc' },
    });

    if (marketData) {
      const currentPrice = marketData.lastPrice;
      const marketValue = position.quantity * currentPrice;
      const unrealizedPnL = marketValue - position.totalCost;

      await this.prisma.position.update({
        where: { id: position.id },
        data: {
          currentPrice,
          marketValue,
          unrealizedPnL,
          lastUpdated: new Date(),
        },
      });

      // Update the position object
      position.currentPrice = currentPrice;
      position.marketValue = marketValue;
      position.unrealizedPnL = unrealizedPnL;
    }
  }

  /**
   * Get position summary with P&L breakdown
   */
  async getPositionSummary(userId: string) {
    const positions = await this.getAllPositions(userId);

    const totalCost = positions.reduce((sum, p) => sum + p.totalCost, 0);
    const totalMarketValue = positions.reduce((sum, p) => sum + (p.marketValue || 0), 0);
    const totalUnrealizedPnL = positions.reduce((sum, p) => sum + (p.unrealizedPnL || 0), 0);
    const totalRealizedPnL = positions.reduce((sum, p) => sum + p.realizedPnL, 0);
    const totalPnL = totalUnrealizedPnL + totalRealizedPnL;

    return {
      positions,
      summary: {
        totalCost,
        totalMarketValue,
        totalUnrealizedPnL,
        totalRealizedPnL,
        totalPnL,
        returnPercent: totalCost > 0 ? (totalPnL / totalCost) * 100 : 0,
      },
    };
  }
}
