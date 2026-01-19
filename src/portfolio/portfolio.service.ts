import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class PortfolioService {
  private readonly logger = new Logger(PortfolioService.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  async getUserPortfolio(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        holdings: {
          where: {
            isMatured: false,
            isRedeemed: false,
          },
          include: {
            security: true,
          },
          orderBy: {
            maturityDate: 'asc',
          },
        },
        transactions: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate portfolio summary
    const totalValue = user.holdings.reduce((sum, holding) => sum + holding.amount, 0);
    const totalReturns = user.holdings.reduce((sum, holding) => {
      // Calculate returns based on current value vs principal
      // This is a simplified calculation - in reality, you'd calculate based on yield and time
      return sum + (holding.amount - holding.amount * 0.8); // Assuming 20% average return
    }, 0);
    const returnPercentage = totalValue > 0 ? (totalReturns / (totalValue - totalReturns)) * 100 : 0;

    // Group holdings by security type
    const holdingsByType = user.holdings.reduce((acc, holding) => {
      const type = holding.security.type;
      if (!acc[type]) {
        acc[type] = [];
      }
      acc[type].push(holding);
      return acc;
    }, {} as Record<string, any[]>);

    // Calculate upcoming maturities (next 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const upcomingMaturities = user.holdings.filter(holding => 
      new Date(holding.maturityDate) <= thirtyDaysFromNow
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isKycVerified: user.isKycVerified,
      },
      summary: {
        totalValue,
        totalReturns,
        returnPercentage: parseFloat(returnPercentage.toFixed(2)),
        activeInvestments: user.holdings.length,
        upcomingMaturities: upcomingMaturities.length,
      },
      holdings: user.holdings,
      holdingsByType,
      recentTransactions: user.transactions,
      upcomingMaturities,
    };
  }

  async getUserHoldings(userId: string) {
    return this.prisma.holding.findMany({
      where: {
        userId,
        isMatured: false,
        isRedeemed: false,
      },
      include: {
        security: true,
      },
      orderBy: {
        purchaseDate: 'desc',
      },
    });
  }

  async getHoldingById(holdingId: string, userId: string) {
    const holding = await this.prisma.holding.findFirst({
      where: {
        id: holdingId,
        userId,
      },
      include: {
        security: true,
        transactions: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!holding) {
      throw new NotFoundException('Holding not found');
    }

    return holding;
  }

  async getUserTransactions(userId: string, limit: number = 50, offset: number = 0) {
    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { userId },
        include: {
          security: {
            select: {
              id: true,
              name: true,
              code: true,
              type: true,
            },
          },
          bankAccount: {
            select: {
              id: true,
              bankName: true,
              accountNumber: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip: offset,
      }),
      this.prisma.transaction.count({
        where: { userId },
      }),
    ]);

    return {
      transactions,
      total,
      hasMore: total > offset + limit,
    };
  }

  async getPortfolioPerformance(userId: string, period: string = '1M') {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        holdings: {
          include: {
            security: true,
          },
        },
        transactions: {
          where: {
            type: {
              in: ['BID', 'DEPOSIT'],
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate historical performance based on transactions
    const performanceData = this.calculatePerformanceData(user.transactions, user.holdings, period);

    return {
      period,
      currentValue: user.holdings.reduce((sum, holding) => sum + holding.amount, 0),
      totalInvested: user.transactions
        .filter(t => t.type === 'BID')
        .reduce((sum, t) => sum + t.amount, 0),
      performanceData,
    };
  }

  async getPortfolioAnalytics(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        holdings: {
          where: {
            isMatured: false,
            isRedeemed: false,
          },
          include: {
            security: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Asset allocation
    const totalValue = user.holdings.reduce((sum, holding) => sum + holding.amount, 0);
    const assetAllocation = user.holdings.reduce((acc, holding) => {
      const type = holding.security.type;
      if (!acc[type]) {
        acc[type] = { value: 0, percentage: 0, count: 0 };
      }
      acc[type].value += holding.amount;
      acc[type].count += 1;
      return acc;
    }, {} as Record<string, { value: number; percentage: number; count: number }>);

    // Calculate percentages
    Object.keys(assetAllocation).forEach(type => {
      assetAllocation[type].percentage = totalValue > 0 
        ? (assetAllocation[type].value / totalValue) * 100 
        : 0;
    });

    // Maturity ladder
    const maturityLadder = this.createMaturityLadder(user.holdings);

    // Yield distribution
    const yieldDistribution = user.holdings.map(holding => ({
      securityName: holding.security.name,
      securityCode: holding.security.code,
      yield: holding.security.type.includes('BILL') ? 24.5 : holding.couponRate || 22.5,
      value: holding.amount,
      maturityDate: holding.maturityDate,
    }));

    // Risk analysis (simplified)
    const riskAnalysis = this.performRiskAnalysis(user.holdings);

    return {
      assetAllocation,
      maturityLadder,
      yieldDistribution,
      riskAnalysis,
      summary: {
        totalValue,
        totalHoldings: user.holdings.length,
        averageYield: this.calculateAverageYield(user.holdings),
        duration: this.calculatePortfolioDuration(user.holdings),
      },
    };
  }

  async exportPortfolioStatement(userId: string, format: string = 'PDF') {
    const portfolio = await this.getUserPortfolio(userId);

    // In a real implementation, you would generate PDF/Excel files
    // For now, we'll return the data that would be used for generation
    return {
      format,
      data: portfolio,
      generatedAt: new Date(),
      fileName: `portfolio-statement-${userId}-${Date.now()}.${format.toLowerCase()}`,
    };
  }

  async downloadTaxCertificate(userId: string, year: number) {
    const startDate = new Date(year, 0, 1); // January 1st
    const endDate = new Date(year, 11, 31); // December 31st

    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        type: {
          in: ['INTEREST_PAYMENT', 'MATURITY_PAYMENT'],
        },
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: 'COMPLETED',
      },
      include: {
        security: {
          select: {
            name: true,
            code: true,
            type: true,
          },
        },
      },
    });

    const totalInterest = transactions.reduce((sum, t) => sum + t.amount, 0);
    const taxWithheld = totalInterest * 0.08; // 8% tax withholding

    return {
      year,
      userId,
      totalInterest,
      taxWithheld,
      netInterest: totalInterest - taxWithheld,
      transactions,
      generatedAt: new Date(),
      fileName: `tax-certificate-${userId}-${year}.pdf`,
    };
  }

  private calculatePerformanceData(transactions: any[], holdings: any[], period: string) {
    // Simplified performance calculation
    // In reality, you'd use historical market data and complex calculations
    const periods = {
      '1W': 7,
      '1M': 30,
      '3M': 90,
      '6M': 180,
      '1Y': 365,
      'ALL': 3650,
    };

    const days = periods[period] || 30;
    const data: Array<{ date: string; value: number }> = [];

    for (let i = days; i >= 0; i -= Math.max(1, Math.floor(days / 12))) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      // Simplified value calculation
      const value = holdings.reduce((sum, holding) => {
        const daysHeld = Math.floor((date.getTime() - new Date(holding.purchaseDate).getTime()) / (1000 * 60 * 60 * 24));
        const accruedInterest = (holding.amount * (holding.couponRate || 0.24) * daysHeld) / 36500;
        return sum + holding.amount + accruedInterest;
      }, 0);

      data.push({
        date: date.toISOString().split('T')[0],
        value: parseFloat(value.toFixed(2)),
      });
    }

    return data;
  }

  private createMaturityLadder(holdings: any[]) {
    const ladder = {
      '0-3M': { value: 0, count: 0 },
      '3-6M': { value: 0, count: 0 },
      '6-12M': { value: 0, count: 0 },
      '1-3Y': { value: 0, count: 0 },
      '3-5Y': { value: 0, count: 0 },
      '5Y+': { value: 0, count: 0 },
    };

    const now = new Date();

    holdings.forEach(holding => {
      const daysToMaturity = Math.ceil((new Date(holding.maturityDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysToMaturity <= 90) ladder['0-3M'].value += holding.amount, ladder['0-3M'].count++;
      else if (daysToMaturity <= 180) ladder['3-6M'].value += holding.amount, ladder['3-6M'].count++;
      else if (daysToMaturity <= 365) ladder['6-12M'].value += holding.amount, ladder['6-12M'].count++;
      else if (daysToMaturity <= 1095) ladder['1-3Y'].value += holding.amount, ladder['1-3Y'].count++;
      else if (daysToMaturity <= 1825) ladder['3-5Y'].value += holding.amount, ladder['3-5Y'].count++;
      else ladder['5Y+'].value += holding.amount, ladder['5Y+'].count++;
    });

    return ladder;
  }

  private performRiskAnalysis(holdings: any[]) {
    const totalValue = holdings.reduce((sum, holding) => sum + holding.amount, 0);
    
    // Concentration risk (largest holding % of portfolio)
    const largestHolding = Math.max(...holdings.map(h => h.amount));
    const concentrationRisk = totalValue > 0 ? (largestHolding / totalValue) * 100 : 0;

    // Duration risk (average time to maturity)
    const avgDaysToMaturity = holdings.reduce((sum, holding) => {
      const days = Math.ceil((new Date(holding.maturityDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0) / holdings.length;

    // Credit risk (all government securities have similar low credit risk)
    const creditRisk = 'LOW'; // Government backed

    // Liquidity risk (based on maturity profile)
    const liquidityRisk = avgDaysToMaturity > 1825 ? 'MEDIUM' : 'LOW';

    return {
      concentrationRisk: parseFloat(concentrationRisk.toFixed(2)),
      durationRisk: parseFloat(avgDaysToMaturity.toFixed(0)),
      creditRisk,
      liquidityRisk,
      overallRisk: concentrationRisk > 50 ? 'HIGH' : avgDaysToMaturity > 1825 ? 'MEDIUM' : 'LOW',
    };
  }

  private calculateAverageYield(holdings: any[]) {
    if (holdings.length === 0) return 0;
    
    const totalYield = holdings.reduce((sum, holding) => {
      return sum + (holding.couponRate || (holding.security.type.includes('BILL') ? 24.5 : 22.5));
    }, 0);

    return parseFloat((totalYield / holdings.length).toFixed(2));
  }

  private calculatePortfolioDuration(holdings: any[]) {
    // Simplified duration calculation
    if (holdings.length === 0) return 0;

    const totalValue = holdings.reduce((sum, holding) => sum + holding.amount, 0);
    const weightedDuration = holdings.reduce((sum, holding) => {
      const daysToMaturity = Math.ceil((new Date(holding.maturityDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      const yearsToMaturity = daysToMaturity / 365;
      const weight = holding.amount / totalValue;
      return sum + (yearsToMaturity * weight);
    }, 0);

    return parseFloat(weightedDuration.toFixed(2));
  }

  async checkUpcomingMaturities() {
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const upcomingMaturities = await this.prisma.holding.findMany({
      where: {
        maturityDate: {
          lte: sevenDaysFromNow,
        },
        isMatured: false,
        isRedeemed: false,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        security: {
          select: {
            name: true,
            code: true,
            type: true,
          },
        },
      },
    });

    // Send maturity notifications
    for (const holding of upcomingMaturities) {
      await this.notificationService.sendMaturityNotification(
        holding.userId,
        holding.security.name,
        holding.maturityDate,
        holding.amount,
      );
    }

    return {
      count: upcomingMaturities.length,
      maturities: upcomingMaturities,
    };
  }
}
