"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var ReportsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const csv_writer_1 = require("csv-writer");
const pdfkit_1 = __importDefault(require("pdfkit"));
let ReportsService = ReportsService_1 = class ReportsService {
    prisma;
    logger = new common_1.Logger(ReportsService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateUserReport(format, filters) {
        const where = {};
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
        }
        else {
            return this.generatePDF(data, 'User Report', filters);
        }
    }
    async generateAuctionReport(format, filters) {
        const where = {};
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
        }
        else {
            return this.generatePDF(data, 'Auction Report', filters);
        }
    }
    async generateTransactionReport(format, filters) {
        const where = {};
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
            take: 1000,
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
        }
        else {
            return this.generatePDF(data, 'Transaction Report', filters);
        }
    }
    async generateBidReport(format, filters) {
        const where = {};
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
        }
        else {
            return this.generatePDF(data, 'Bid Report', filters);
        }
    }
    async generateKycReport(format, filters) {
        const where = {};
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
        }
        else {
            return this.generatePDF(data, 'KYC Report', filters);
        }
    }
    generateCSV(data, title) {
        if (data.length === 0) {
            return Buffer.from(`${title}\nNo data available for the selected filters.`);
        }
        const headers = Object.keys(data[0]).map(key => ({ id: key, title: key }));
        const csvStringifier = (0, csv_writer_1.createObjectCsvStringifier)({ header: headers });
        const headerString = csvStringifier.getHeaderString();
        const recordsString = csvStringifier.stringifyRecords(data);
        return Buffer.from(headerString + recordsString);
    }
    async generatePDF(data, title, filters) {
        return new Promise((resolve, reject) => {
            const doc = new pdfkit_1.default({ margin: 50, size: 'A4', layout: 'landscape' });
            const chunks = [];
            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);
            doc.fontSize(20).text(title, { align: 'center' });
            doc.moveDown();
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
            doc.fontSize(8).text(`Total Records: ${data.length}`, 50, doc.page.height - 50, { align: 'center' });
            doc.end();
        });
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = ReportsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map