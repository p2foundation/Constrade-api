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
exports.SecuritiesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const securities_service_1 = require("./securities.service");
const create_security_dto_1 = require("./dto/create-security.dto");
const update_security_dto_1 = require("./dto/update-security.dto");
const at_guard_1 = require("../common/guards/at.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const securities_dto_1 = require("./dto/securities.dto");
let SecuritiesController = class SecuritiesController {
    securitiesService;
    constructor(securitiesService) {
        this.securitiesService = securitiesService;
    }
    create(createSecurityDto) {
        return this.securitiesService.createSecurity(createSecurityDto);
    }
    createSample() {
        return this.securitiesService.createSampleSecurities();
    }
    findAll() {
        return this.securitiesService.getAllSecurities();
    }
    getMarketStats() {
        return this.securitiesService.getMarketStats();
    }
    getYieldCurve() {
        return this.securitiesService.getYieldCurve();
    }
    getTreasuryBills() {
        return this.securitiesService.getTreasuryBills();
    }
    getTreasuryBonds() {
        return this.securitiesService.getTreasuryBonds();
    }
    search(query) {
        return this.securitiesService.searchSecurities(query);
    }
    getByType(type) {
        return this.securitiesService.getSecuritiesByType(type);
    }
    findOne(id) {
        return this.securitiesService.getSecurityById(id);
    }
    getPerformance(id) {
        return this.securitiesService.getSecurityPerformance(id);
    }
    update(id, updateSecurityDto) {
        return this.securitiesService.updateSecurity(id, updateSecurityDto);
    }
    remove(id) {
        return this.securitiesService.deactivateSecurity(id);
    }
};
exports.SecuritiesController = SecuritiesController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Create a new security',
        description: 'Create a new government security. Only administrators can create securities.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Security created successfully',
        type: securities_dto_1.SecurityDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Invalid security data',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    (0, swagger_1.ApiBody)({ type: create_security_dto_1.CreateSecurityDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_security_dto_1.CreateSecurityDto]),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('sample'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Create sample securities',
        description: 'Create sample government securities for testing purposes. Only administrators can access this endpoint.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sample securities created successfully',
        type: [securities_dto_1.SecurityDto],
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
], SecuritiesController.prototype, "createSample", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get all securities',
        description: 'Retrieve all available government securities with market data. This endpoint is essential for mobile apps to display available instruments.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Securities retrieved successfully',
        type: securities_dto_1.SecurityListResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, description: 'Filter by security type' }),
    (0, swagger_1.ApiQuery)({ name: 'isActive', required: false, description: 'Filter by active status' }),
    (0, swagger_1.ApiQuery)({ name: 'isTradable', required: false, description: 'Filter by tradable status' }),
    (0, swagger_1.ApiQuery)({ name: 'minMaturityDays', required: false, description: 'Minimum maturity period in days' }),
    (0, swagger_1.ApiQuery)({ name: 'maxMaturityDays', required: false, description: 'Maximum maturity period in days' }),
    (0, swagger_1.ApiQuery)({ name: 'sortBy', required: false, description: 'Sort by field' }),
    (0, swagger_1.ApiQuery)({ name: 'sortOrder', required: false, description: 'Sort order' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get market statistics',
        description: 'Retrieve overall market statistics and summary information for all securities.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Market statistics retrieved successfully',
        type: securities_dto_1.MarketSummaryDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "getMarketStats", null);
__decorate([
    (0, common_1.Get)('yield-curve'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get yield curve data',
        description: 'Retrieve current yield curve information for treasury securities. Essential for investment decisions and market analysis.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Yield curve data retrieved successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "getYieldCurve", null);
__decorate([
    (0, common_1.Get)('treasury-bills'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get treasury bills',
        description: 'Retrieve all available treasury bills with their current market data and yields.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Treasury bills retrieved successfully',
        type: [securities_dto_1.SecurityDto],
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "getTreasuryBills", null);
__decorate([
    (0, common_1.Get)('treasury-bonds'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get treasury bonds',
        description: 'Retrieve all available treasury bonds with their current market data and coupon rates.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Treasury bonds retrieved successfully',
        type: [securities_dto_1.SecurityDto],
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "getTreasuryBonds", null);
__decorate([
    (0, common_1.Get)('search'),
    (0, swagger_1.ApiOperation)({
        summary: 'Search securities',
        description: 'Search for securities by name, code, or other attributes. Useful for mobile app search functionality.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Search results retrieved successfully',
        type: [securities_dto_1.SecurityDto],
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiQuery)({ name: 'q', required: true, description: 'Search query' }),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "search", null);
__decorate([
    (0, common_1.Get)('type/:type'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get securities by type',
        description: 'Retrieve all securities of a specific type (treasury bills, bonds, etc.).',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Securities retrieved successfully',
        type: [securities_dto_1.SecurityDto],
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiParam)({ name: 'type', description: 'Security type', enum: ['TREASURY_BILL', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'] }),
    __param(0, (0, common_1.Param)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "getByType", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get security by ID',
        description: 'Retrieve detailed information about a specific security including current market data and trading statistics.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Security retrieved successfully',
        type: securities_dto_1.SecurityDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Security not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Security ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':id/performance'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get security performance',
        description: 'Retrieve performance analytics for a specific security including historical data and returns.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Security performance retrieved successfully',
        type: 'object',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Security not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Security ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "getPerformance", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Update security',
        description: 'Update security information. Only administrators can modify securities.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Security updated successfully',
        type: securities_dto_1.SecurityDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - Invalid update data',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Security not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Security ID' }),
    (0, swagger_1.ApiBody)({ type: update_security_dto_1.UpdateSecurityDto }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_security_dto_1.UpdateSecurityDto]),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Deactivate security',
        description: 'Deactivate a security (soft delete). Only administrators can deactivate securities.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Security deactivated successfully',
        type: securities_dto_1.SecurityDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Admin access required',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Security not found',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Security ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SecuritiesController.prototype, "remove", null);
exports.SecuritiesController = SecuritiesController = __decorate([
    (0, swagger_1.ApiTags)('Securities'),
    (0, common_1.Controller)('securities'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    __metadata("design:paramtypes", [securities_service_1.SecuritiesService])
], SecuritiesController);
//# sourceMappingURL=securities.controller.js.map