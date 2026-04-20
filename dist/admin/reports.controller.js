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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminReportsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const reports_service_1 = require("./reports.service");
const at_guard_1 = require("../common/guards/at.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const ip_whitelist_guard_1 = require("../common/guards/ip-whitelist.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
let AdminReportsController = class AdminReportsController {
    reportsService;
    constructor(reportsService) {
        this.reportsService = reportsService;
    }
    async getReport(type, query, res) {
        try {
            const format = (query.format || 'csv').toLowerCase();
            if (!['csv', 'pdf'].includes(format)) {
                throw new common_1.BadRequestException('Format must be csv or pdf');
            }
            const filters = {
                startDate: query.startDate,
                endDate: query.endDate,
                status: query.status,
                role: query.role,
                auctionType: query.auctionType,
                securityType: query.securityType,
                userId: query.userId,
                auctionId: query.auctionId,
            };
            let buffer;
            const reportType = type.toLowerCase();
            switch (reportType) {
                case 'users':
                    buffer = await this.reportsService.generateUserReport(format, filters);
                    break;
                case 'auctions':
                    buffer = await this.reportsService.generateAuctionReport(format, filters);
                    break;
                case 'transactions':
                    buffer = await this.reportsService.generateTransactionReport(format, filters);
                    break;
                case 'bids':
                    buffer = await this.reportsService.generateBidReport(format, filters);
                    break;
                case 'kyc':
                    buffer = await this.reportsService.generateKycReport(format, filters);
                    break;
                case 'audit-trail':
                case 'compliance':
                case 'treasury-trading':
                case 'settlements':
                case 'repo-positions':
                case 'repo-collateral':
                case 'repo-exposure':
                case 'corporate-bonds':
                case 'bond-allocations':
                case 'bond-applications':
                case 'positions':
                case 'risk-exposure':
                case 'regulatory':
                    const reportName = type.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    buffer = Buffer.from(`${reportName} Report\n\nComing Soon!\n\nThis report is currently under development and will be available in a future update.\n\nFor immediate assistance, please contact the development team.`);
                    break;
                default:
                    throw new common_1.BadRequestException(`Unknown report type: ${type}`);
            }
            const contentType = format === 'pdf' ? 'application/pdf' : 'text/csv';
            const extension = format === 'pdf' ? 'pdf' : 'csv';
            res.setHeader('Content-Type', contentType);
            res.setHeader('Content-Disposition', `attachment; filename=${reportType}-report.${extension}`);
            res.send(buffer);
        }
        catch (e) {
            const message = `Error generating report (${type}): ${e?.message || 'Unknown error'}`;
            res.setHeader('Content-Type', 'text/plain');
            res.status(e.status || 500).send(message);
        }
    }
};
exports.AdminReportsController = AdminReportsController;
__decorate([
    (0, common_1.Get)(':type'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate report', description: 'Generate and download a report (users, auctions, transactions, bids, kyc) in CSV or PDF format' }),
    __param(0, (0, common_1.Param)('type')),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminReportsController.prototype, "getReport", null);
exports.AdminReportsController = AdminReportsController = __decorate([
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, ip_whitelist_guard_1.IpWhitelistGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.SUPER_ADMIN, client_1.UserRole.ADMIN, client_1.UserRole.DEVELOPER, client_1.UserRole.ANALYST, client_1.UserRole.PRIMARY_DEALER, client_1.UserRole.COMPLIANCE_OFFICER),
    (0, swagger_1.ApiTags)('Admin Reports'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/reports'),
    __metadata("design:paramtypes", [reports_service_1.ReportsService])
], AdminReportsController);
//# sourceMappingURL=reports.controller.js.map