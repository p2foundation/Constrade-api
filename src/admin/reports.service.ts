import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { createObjectCsvStringifier } from 'csv-writer';
import PDFDocument from 'pdfkit';
import { Readable } from 'stream';

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
  role?: string;
  auctionType?: string;
  securityType?: string;
  userId?: string;
  auctionId?: string;
}

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Generate user report in CSV or PDF format
   */
  async generateUserReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer> {
    const where: any = {};
    
    if (filters.startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(filters.startDate) };
    }
    if (filters.endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(filters.endDate) };
    }
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.role) {
      where.roles = { has: filters.role };
    }

    const users = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        accountType: true,
        status: true,
        isKycVerified: true,
        createdAt: true,
        lastLoginAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const data = users.map(u => ({
      ID: u.id,
      Email: u.email,
      Name: `${u.firstName || ''} ${u.lastName || ''}`.trim(),
      'Account Type': u.accountType,
      Status: u.status,
      'KYC Verified': u.isKycVerified ? 'Yes' : 'No',
      'Created At': u.createdAt.toISOString().split('T')[0],
      'Last Login': u.lastLoginAt ? u.lastLoginAt.toISOString().split('T')[0] : 'Never',
    }));

    if (format === 'csv') {
      return this.generateCSV(data, 'User Report');
    } else {
      return this.generatePDF(data, 'User Report', filters);
    }
  }

  /**
   * Generate auction report in CSV or PDF format
   */
  async generateAuctionReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer> {
    const where: any = {};
    
    if (filters.startDate) {
      where.auctionDate = { ...where.auctionDate, gte: new Date(filters.startDate) };
    }
    if (filters.endDate) {
      where.auctionDate = { ...where.auctionDate, lte: new Date(filters.endDate) };
    }
    if (filters.status) {
      where.status = filters.status;
    }

    const auctions = await this.prisma.auction.findMany({
      where,
      include: {
        security: {
          select: {
            name: true,
            type: true,
            couponRate: true,
          },
        },
        _count: {
          select: { bids: true },
        },
      },
      orderBy: { auctionDate: 'desc' },
    });

    const data = auctions.map(a => ({
      ID: a.id,
      'Security Name': a.security.name,
      'Security Type': a.security.type,
      'Auction Date': a.auctionDate.toISOString().split('T')[0],
      'Settlement Date': a.settlementDate.toISOString().split('T')[0],
      Status: a.status,
      'Total Bids': a.totalBids,
      'Total Amount': a.totalAmount.toString(),
      'Min Bid Amount': a.minBidAmount.toString(),
      'Max Bid Amount': a.maxBidAmount?.toString() || 'N/A',
      'Cutoff Yield': a.cutoffYield?.toString() || 'N/A',
      'Cutoff Price': a.cutoffPrice?.toString() || 'N/A',
      'Weighted Avg Yield': a.weightedAvgYield?.toString() || 'N/A',
      'Created At': a.createdAt.toISOString().split('T')[0],
    }));

    if (format === 'csv') {
      return this.generateCSV(data, 'Auction Report');
    } else {
      return this.generatePDF(data, 'Auction Report', filters);
    }
  }

  /**
   * Generate transaction report in CSV or PDF format
   */
  async generateTransactionReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer> {
    const where: any = {};
    
    if (filters.startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(filters.startDate) };
    }
    if (filters.endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(filters.endDate) };
    }
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.userId) {
      where.userId = filters.userId;
    }

    const transactions = await this.prisma.transaction.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        security: {
          select: {
            name: true,
            type: true,
          },
        },
        auction: {
          select: {
            id: true,
            auctionDate: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 1000, // Limit to prevent huge reports
    });

    const data = transactions.map(t => ({
      ID: t.id,
      Type: t.type,
      Amount: t.amount?.toString() || '0',
      Status: t.status,
      Reference: t.reference || 'N/A',
      Description: t.description || 'N/A',
      User: t.user ? `${t.user.firstName || ''} ${t.user.lastName || ''}`.trim() : 'N/A',
      Email: t.user?.email || 'N/A',
      Security: t.security?.name || 'N/A',
      'Security Type': t.security?.type || 'N/A',
      'Auction ID': t.auction?.id || 'N/A',
      'Auction Date': t.auction?.auctionDate?.toISOString().split('T')[0] || 'N/A',
      'Processed At': t.processedAt ? t.processedAt.toISOString().split('T')[0] : 'N/A',
      'Created At': t.createdAt.toISOString().split('T')[0],
    }));

    if (format === 'csv') {
      return this.generateCSV(data, 'Transaction Report');
    } else {
      return this.generatePDF(data, 'Transaction Report', filters);
    }
  }

  /**
   * Generate bid report in CSV or PDF format
   */
  async generateBidReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer> {
    const where: any = {};
    
    if (filters.startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(filters.startDate) };
    }
    if (filters.endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(filters.endDate) };
    }
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.auctionId) {
      where.auctionId = filters.auctionId;
    }
    if (filters.userId) {
      where.userId = filters.userId;
    }

    const bids = await this.prisma.bid.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        auction: {
          select: {
            id: true,
            auctionDate: true,
            status: true,
            security: {
              select: {
                name: true,
                type: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 1000,
    });

    const data = bids.map(b => ({
      ID: b.id,
      Amount: b.amount?.toString() || '0',
      Yield: b.yield?.toString() || 'N/A',
      Type: b.type,
      Status: b.status,
      'Allocated Amount': b.allocatedAmount?.toString() || 'N/A',
      'Allocated Yield': b.allocatedYield?.toString() || 'N/A',
      'Is Winning': b.isWinning ? 'Yes' : 'No',
      User: b.user ? `${b.user.firstName || ''} ${b.user.lastName || ''}`.trim() : 'N/A',
      Email: b.user?.email || 'N/A',
      'Auction ID': b.auction?.id || 'N/A',
      'Auction Date': b.auction?.auctionDate?.toISOString().split('T')[0] || 'N/A',
      'Security Name': b.auction?.security?.name || 'N/A',
      'Security Type': b.auction?.security?.type || 'N/A',
      'CSD Account': b.csdAccountNumber || 'N/A',
      'Funds Earmarked': b.fundsEarmarked ? 'Yes' : 'No',
      'Earmark Reference': b.earmarkReference || 'N/A',
      'Created At': b.createdAt.toISOString().split('T')[0],
    }));

    if (format === 'csv') {
      return this.generateCSV(data, 'Bid Report');
    } else {
      return this.generatePDF(data, 'Bid Report', filters);
    }
  }

  /**
   * Generate KYC report in CSV or PDF format
   */
  async generateKycReport(format: 'csv' | 'pdf', filters: ReportFilters): Promise<Buffer> {
    const where: any = {};
    
    if (filters.startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(filters.startDate) };
    }
    if (filters.endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(filters.endDate) };
    }
    if (filters.status) {
      where.status = filters.status;
    }

    const users = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        accountType: true,
        status: true,
        isKycVerified: true,
        createdAt: true,
        lastLoginAt: true,
        phone: true,
        dateOfBirth: true,
        address: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const data = users.map(u => ({
      'User ID': u.id,
      Email: u.email,
      Name: `${u.firstName || ''} ${u.lastName || ''}`.trim(),
      Phone: u.phone || 'N/A',
      'Date of Birth': u.dateOfBirth || 'N/A',
      Address: u.address || 'N/A',
      'Account Type': u.accountType,
      Status: u.status,
      'KYC Verified': u.isKycVerified ? 'Yes' : 'No',
      'Created At': u.createdAt.toISOString().split('T')[0],
      'Last Login': u.lastLoginAt ? u.lastLoginAt.toISOString().split('T')[0] : 'Never',
    }));

    if (format === 'csv') {
      return this.generateCSV(data, 'KYC Report');
    } else {
      return this.generatePDF(data, 'KYC Report', filters);
    }
  }

  /**
   * Generate CSV from data array
   */
  private generateCSV(data: any[], title: string): Buffer {
    if (data.length === 0) {
      return Buffer.from(`${title}\nNo data available for the selected filters.`);
    }

    const headers = Object.keys(data[0]).map(key => ({ id: key, title: key }));
    const csvStringifier = createObjectCsvStringifier({ header: headers });
    
    const headerString = csvStringifier.getHeaderString();
    const recordsString = csvStringifier.stringifyRecords(data);
    
    return Buffer.from(headerString + recordsString);
  }

  /**
   * Generate PDF from data array
   */
  private async generatePDF(data: any[], title: string, filters: ReportFilters): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4', layout: 'landscape' });
      const chunks: Buffer[] = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text(title, { align: 'center' });
      doc.moveDown();

      // Filters info
      doc.fontSize(10).text(`Generated: ${new Date().toISOString().split('T')[0]}`, { align: 'right' });
      if (filters.startDate || filters.endDate) {
        const dateRange = `Date Range: ${filters.startDate || 'N/A'} to ${filters.endDate || 'N/A'}`;
        doc.text(dateRange, { align: 'right' });
      }
      doc.moveDown();

      if (data.length === 0) {
        doc.fontSize(12).text('No data available for the selected filters.');
        doc.end();
        return;
      }

      // Table headers
      const headers = Object.keys(data[0]);
      const columnWidth = (doc.page.width - 100) / headers.length;
      
      doc.fontSize(9).fillColor('#000');
      let xPos = 50;
      headers.forEach(header => {
        doc.text(header, xPos, doc.y, { width: columnWidth, align: 'left' });
        xPos += columnWidth;
      });
      
      doc.moveDown();
      doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
      doc.moveDown(0.5);

      // Table rows
      data.forEach((row, index) => {
        if (doc.y > doc.page.height - 100) {
          doc.addPage();
          doc.fontSize(9);
        }

        xPos = 50;
        headers.forEach(header => {
          const value = String(row[header] || '');
          doc.text(value.substring(0, 30), xPos, doc.y, { width: columnWidth, align: 'left' });
          xPos += columnWidth;
        });
        doc.moveDown(0.5);
      });

      // Footer
      doc.fontSize(8).text(
        `Total Records: ${data.length}`,
        50,
        doc.page.height - 50,
        { align: 'center' }
      );

      doc.end();
    });
  }
}
