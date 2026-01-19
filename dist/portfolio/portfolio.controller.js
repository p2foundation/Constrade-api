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
exports.PortfolioController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const portfolio_service_1 = require("./portfolio.service");
const at_guard_1 = require("../common/guards/at.guard");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const portfolio_dto_1 = require("./dto/portfolio.dto");
let PortfolioController = class PortfolioController {
    portfolioService;
    constructor(portfolioService) {
        this.portfolioService = portfolioService;
    }
    getUserPortfolio(userId) {
        return this.portfolioService.getUserPortfolio(userId);
    }
    getUserHoldings(userId) {
        return this.portfolioService.getUserHoldings(userId);
    }
    getHoldingById(holdingId, userId) {
        return this.portfolioService.getHoldingById(holdingId, userId);
    }
    getUserTransactions(userId) {
        return this.portfolioService.getUserTransactions(userId);
    }
    getPortfolioPerformance(userId) {
        return this.portfolioService.getPortfolioPerformance(userId);
    }
    getPortfolioAnalytics(userId) {
        return this.portfolioService.getPortfolioAnalytics(userId);
    }
    exportPortfolioStatement(userId, format = 'PDF') {
        return this.portfolioService.exportPortfolioStatement(userId, format);
    }
    downloadTaxCertificate(userId, year) {
        return this.portfolioService.downloadTaxCertificate(userId, parseInt(year));
    }
    checkUpcomingMaturities() {
        return this.portfolioService.checkUpcomingMaturities();
    }
};
exports.PortfolioController = PortfolioController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user portfolio',
        description: 'Retrieve complete portfolio information including holdings, summary, and performance data for the authenticated user.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Portfolio retrieved successfully',
        type: portfolio_dto_1.PortfolioListResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Portfolio not found',
    }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "getUserPortfolio", null);
__decorate([
    (0, common_1.Get)('holdings'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user holdings',
        description: 'Retrieve all securities holdings for the authenticated user with optional filtering and pagination.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Holdings retrieved successfully',
        type: portfolio_dto_1.PortfolioListResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'securityType', required: false, description: 'Filter by security type' }),
    (0, swagger_1.ApiQuery)({ name: 'maturityStatus', required: false, description: 'Filter by maturity status' }),
    (0, swagger_1.ApiQuery)({ name: 'minAmount', required: false, description: 'Minimum amount in GHS' }),
    (0, swagger_1.ApiQuery)({ name: 'maxAmount', required: false, description: 'Maximum amount in GHS' }),
    (0, swagger_1.ApiQuery)({ name: 'sortBy', required: false, description: 'Sort by field' }),
    (0, swagger_1.ApiQuery)({ name: 'sortOrder', required: false, description: 'Sort order' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "getUserHoldings", null);
__decorate([
    (0, common_1.Get)('holdings/:holdingId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get holding by ID',
        description: 'Retrieve detailed information about a specific security holding.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Holding retrieved successfully',
        type: portfolio_dto_1.HoldingDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Holding belongs to another user',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Holding not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'holdingId', description: 'Holding ID' }),
    __param(0, (0, common_1.Param)('holdingId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "getHoldingById", null);
__decorate([
    (0, common_1.Get)('transactions'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user transactions',
        description: 'Retrieve transaction history for the authenticated user with optional filtering and pagination.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Transactions retrieved successfully',
        type: portfolio_dto_1.TransactionListResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, description: 'Filter by transaction type' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, description: 'Filter by transaction status' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, description: 'Filter by start date' }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, description: 'Filter by end date' }),
    (0, swagger_1.ApiQuery)({ name: 'minAmount', required: false, description: 'Minimum amount in GHS' }),
    (0, swagger_1.ApiQuery)({ name: 'maxAmount', required: false, description: 'Maximum amount in GHS' }),
    (0, swagger_1.ApiQuery)({ name: 'sortBy', required: false, description: 'Sort by field' }),
    (0, swagger_1.ApiQuery)({ name: 'sortOrder', required: false, description: 'Sort order' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "getUserTransactions", null);
__decorate([
    (0, common_1.Get)('performance'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get portfolio performance',
        description: 'Retrieve performance analytics for the user\'s portfolio over different time periods.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Performance data retrieved successfully',
        type: portfolio_dto_1.PerformanceDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, description: 'Performance period' }),
    (0, swagger_1.ApiQuery)({ name: 'includeDailyData', required: false, description: 'Include daily data points' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "getPortfolioPerformance", null);
__decorate([
    (0, common_1.Get)('analytics'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get portfolio analytics',
        description: 'Retrieve comprehensive analytics including risk metrics, allocation analysis, and performance insights.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Analytics retrieved successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "getPortfolioAnalytics", null);
__decorate([
    (0, common_1.Get)('export'),
    (0, swagger_1.ApiOperation)({
        summary: 'Export portfolio statement',
        description: 'Export portfolio statement in various formats (PDF, Excel, CSV) for download.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Portfolio statement exported successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Invalid export format',
    }),
    (0, swagger_1.ApiQuery)({ name: 'format', required: false, description: 'Export format', enum: ['PDF', 'EXCEL', 'CSV'] }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Query)('format')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "exportPortfolioStatement", null);
__decorate([
    (0, common_1.Get)('tax-certificate/:year'),
    (0, swagger_1.ApiOperation)({
        summary: 'Download tax certificate',
        description: 'Download tax certificate for a specific tax year for investment income reporting.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Tax certificate downloaded successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Tax certificate not found for specified year',
    }),
    (0, swagger_1.ApiParam)({ name: 'year', description: 'Tax year (e.g., 2025)', example: 2025 }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Param)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "downloadTaxCertificate", null);
__decorate([
    (0, common_1.Post)('check-maturities'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Check upcoming maturities',
        description: 'Check for upcoming security maturities and trigger maturity notifications. Only administrators can access this endpoint.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Maturity check completed successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PortfolioController.prototype, "checkUpcomingMaturities", null);
exports.PortfolioController = PortfolioController = __decorate([
    (0, swagger_1.ApiTags)('Portfolio'),
    (0, common_1.Controller)('portfolio'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    __metadata("design:paramtypes", [portfolio_service_1.PortfolioService])
], PortfolioController);
//# sourceMappingURL=portfolio.controller.js.map