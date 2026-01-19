import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSecurityDto } from './dto/create-security.dto';
import { UpdateSecurityDto } from './dto/update-security.dto';
import { SecurityType } from '@prisma/client';

@Injectable()
export class SecuritiesService {
  private readonly logger = new Logger(SecuritiesService.name);

  constructor(private prisma: PrismaService) {}

  async createSecurity(createSecurityDto: CreateSecurityDto) {
    const { code, type, issueDate, maturityDate, couponRate, faceValue, minDenomination } = createSecurityDto;

    // Check if security code already exists
    const existingSecurity = await this.prisma.security.findUnique({
      where: { code },
    });

    if (existingSecurity) {
      throw new BadRequestException('Security with this code already exists');
    }

    // Validate dates
    if (new Date(maturityDate) <= new Date(issueDate)) {
      throw new BadRequestException('Maturity date must be after issue date');
    }

    // Validate bond-specific fields
    if (type === SecurityType.TREASURY_BILL && couponRate !== undefined) {
      throw new BadRequestException('Treasury Bills should not have coupon rates');
    }

    if ((type === SecurityType.TREASURY_BOND || type === SecurityType.FIXED_RATE_BOND) && !couponRate) {
      throw new BadRequestException('Bonds must have a coupon rate');
    }

    const security = await this.prisma.security.create({
      data: {
        ...createSecurityDto,
        issueDate: new Date(issueDate),
        maturityDate: new Date(maturityDate),
      },
    });

    this.logger.log(`Created security ${security.code} (${type})`);
    return security;
  }

  async getAllSecurities() {
    return this.prisma.security.findMany({
      where: {
        isActive: true,
      },
      include: {
        auctions: {
          select: {
            id: true,
            auctionDate: true,
            status: true,
            cutoffYield: true,
          },
          orderBy: {
            auctionDate: 'desc',
          },
          take: 3,
        },
        _count: {
          select: {
            holdings: true,
            auctions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getSecurityById(id: string) {
    const security = await this.prisma.security.findUnique({
      where: { id },
      include: {
        auctions: {
          include: {
            bids: {
              select: {
                id: true,
                amount: true,
                yield: true,
                status: true,
              },
            },
          },
          orderBy: {
            auctionDate: 'desc',
          },
        },
        holdings: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          take: 10,
        },
      },
    });

    if (!security) {
      throw new NotFoundException('Security not found');
    }

    return security;
  }

  async updateSecurity(id: string, updateSecurityDto: UpdateSecurityDto) {
    const security = await this.prisma.security.findUnique({
      where: { id },
    });

    if (!security) {
      throw new NotFoundException('Security not found');
    }

    const updatedSecurity = await this.prisma.security.update({
      where: { id },
      data: {
        ...updateSecurityDto,
        ...(updateSecurityDto.issueDate && { issueDate: new Date(updateSecurityDto.issueDate) }),
        ...(updateSecurityDto.maturityDate && { maturityDate: new Date(updateSecurityDto.maturityDate) }),
      },
    });

    this.logger.log(`Updated security ${security.code}`);
    return updatedSecurity;
  }

  async deactivateSecurity(id: string) {
    const security = await this.prisma.security.findUnique({
      where: { id },
    });

    if (!security) {
      throw new NotFoundException('Security not found');
    }

    const deactivatedSecurity = await this.prisma.security.update({
      where: { id },
      data: { isActive: false },
    });

    this.logger.log(`Deactivated security ${security.code}`);
    return deactivatedSecurity;
  }

  async getSecuritiesByType(type: SecurityType) {
    return this.prisma.security.findMany({
      where: {
        type,
        isActive: true,
      },
      orderBy: {
        maturityDate: 'asc',
      },
    });
  }

  async getTreasuryBills() {
    return this.getSecuritiesByType(SecurityType.TREASURY_BILL);
  }

  async getTreasuryBonds() {
    return this.prisma.security.findMany({
      where: {
        type: {
          in: [SecurityType.TREASURY_BOND, SecurityType.FIXED_RATE_BOND],
        },
        isActive: true,
      },
      orderBy: {
        maturityDate: 'asc',
      },
    });
  }

  async getMarketStats() {
    const [
      totalSecurities,
      activeAuctions,
      totalHoldings,
      totalMarketValue,
    ] = await Promise.all([
      this.prisma.security.count({
        where: { isActive: true },
      }),
      this.prisma.auction.count({
        where: { status: 'OPEN' },
      }),
      this.prisma.holding.count({
        where: { isMatured: false },
      }),
      this.prisma.holding.aggregate({
        _sum: { amount: true },
        where: { isMatured: false },
      }),
    ]);

    // Calculate average yield (this would typically come from market data)
    const recentAuctions = await this.prisma.auction.findMany({
      where: {
        status: 'SETTLED',
        cutoffYield: { not: null },
      },
      orderBy: { settlementDate: 'desc' },
      take: 10,
    });

    const avgYield = recentAuctions.length > 0
      ? recentAuctions.reduce((sum, auction) => sum + (auction.cutoffYield || 0), 0) / recentAuctions.length
      : 0;

    return {
      totalSecurities,
      activeAuctions,
      totalHoldings,
      totalMarketValue: totalMarketValue._sum.amount || 0,
      averageYield: parseFloat(avgYield.toFixed(2)),
    };
  }

  async getYieldCurve() {
    // Get recent settled auctions to build yield curve
    const recentAuctions = await this.prisma.auction.findMany({
      where: {
        status: 'SETTLED',
        cutoffYield: { not: null },
      },
      include: {
        security: {
          select: {
            code: true,
            type: true,
            maturityDate: true,
          },
        },
      },
      orderBy: { settlementDate: 'desc' },
      take: 20,
    });

    // Group by tenor (time to maturity)
    const yieldCurvePoints = recentAuctions.map(auction => {
      const daysToMaturity = Math.ceil(
        (new Date(auction.security.maturityDate).getTime() - new Date(auction.settlementDate).getTime()) 
        / (1000 * 60 * 60 * 24)
      );
      
      return {
        securityCode: auction.security.code,
        type: auction.security.type,
        tenorDays: daysToMaturity,
        tenorYears: (daysToMaturity / 365).toFixed(1),
        yield: auction.cutoffYield,
        settlementDate: auction.settlementDate,
      };
    });

    // Sort by tenor
    yieldCurvePoints.sort((a, b) => a.tenorDays - b.tenorDays);

    return yieldCurvePoints;
  }

  async searchSecurities(query: string) {
    return this.prisma.security.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { code: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: {
        auctions: {
          select: {
            id: true,
            auctionDate: true,
            status: true,
            cutoffYield: true,
          },
          orderBy: {
            auctionDate: 'desc',
          },
          take: 1,
        },
      },
    });
  }

  async getSecurityPerformance(id: string) {
    const security = await this.prisma.security.findUnique({
      where: { id },
      include: {
        auctions: {
          where: {
            status: 'SETTLED',
            cutoffYield: { not: null },
          },
          orderBy: { settlementDate: 'asc' },
        },
      },
    });

    if (!security) {
      throw new NotFoundException('Security not found');
    }

    return {
      securityId: security.id,
      code: security.code,
      name: security.name,
      type: security.type,
      performance: security.auctions.map(auction => ({
        auctionDate: auction.auctionDate,
        settlementDate: auction.settlementDate,
        yield: auction.cutoffYield,
        price: auction.cutoffPrice,
      })),
    };
  }

  async createSampleSecurities() {
    // Create some sample securities for testing
    const sampleSecurities = [
      {
        name: '91-Day Treasury Bill',
        code: 'T-BILL-91D-2024',
        type: SecurityType.TREASURY_BILL,
        issueDate: new Date(),
        maturityDate: new Date(Date.now() + 91 * 24 * 60 * 60 * 1000),
        faceValue: 100,
        minDenomination: 100,
      },
      {
        name: '182-Day Treasury Bill',
        code: 'T-BILL-182D-2024',
        type: SecurityType.TREASURY_BILL,
        issueDate: new Date(),
        maturityDate: new Date(Date.now() + 182 * 24 * 60 * 60 * 1000),
        faceValue: 100,
        minDenomination: 100,
      },
      {
        name: '364-Day Treasury Bill',
        code: 'T-BILL-364D-2024',
        type: SecurityType.TREASURY_BILL,
        issueDate: new Date(),
        maturityDate: new Date(Date.now() + 364 * 24 * 60 * 60 * 1000),
        faceValue: 100,
        minDenomination: 100,
      },
      {
        name: '2-Year Government Bond',
        code: 'BOND-2Y-2024',
        type: SecurityType.TREASURY_BOND,
        issueDate: new Date(),
        maturityDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000),
        couponRate: 22.5,
        faceValue: 1000,
        minDenomination: 1000,
      },
      {
        name: '5-Year Government Bond',
        code: 'BOND-5Y-2024',
        type: SecurityType.TREASURY_BOND,
        issueDate: new Date(),
        maturityDate: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000),
        couponRate: 24.0,
        faceValue: 1000,
        minDenomination: 1000,
      },
    ];

    for (const securityData of sampleSecurities) {
      const existing = await this.prisma.security.findUnique({
        where: { code: securityData.code },
      });

      if (!existing) {
        await this.prisma.security.create({
          data: securityData,
        });
        this.logger.log(`Created sample security: ${securityData.code}`);
      }
    }

    return { message: 'Sample securities created successfully' };
  }
}
