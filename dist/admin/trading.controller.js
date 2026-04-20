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
exports.AdminTradingController = exports.AdminTradingTestController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const at_guard_1 = require("../common/guards/at.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const ip_whitelist_guard_1 = require("../common/guards/ip-whitelist.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const trading_stats_service_1 = require("./trading-stats.service");
let AdminTradingTestController = class AdminTradingTestController {
    getPing() {
        return {
            message: '✅ Admin trading controller routing works!',
            timestamp: new Date().toISOString(),
        };
    }
};
exports.AdminTradingTestController = AdminTradingTestController;
__decorate([
    (0, common_1.Get)('ping'),
    (0, swagger_1.ApiOperation)({ summary: 'Ping test', description: 'Test admin trading controller routing' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminTradingTestController.prototype, "getPing", null);
exports.AdminTradingTestController = AdminTradingTestController = __decorate([
    (0, swagger_1.ApiTags)('Admin Trading'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, ip_whitelist_guard_1.IpWhitelistGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.SUPER_ADMIN, client_1.UserRole.ADMIN, client_1.UserRole.DEVELOPER),
    (0, common_1.Controller)('admin/trading-test')
], AdminTradingTestController);
let AdminTradingController = class AdminTradingController {
    tradingStatsService;
    constructor(tradingStatsService) {
        this.tradingStatsService = tradingStatsService;
    }
    async getTradingStats() {
        return this.tradingStatsService.getTradingStats();
    }
    async getTreasuryBills(status, search, page, limit) {
        return this.tradingStatsService.getTreasuryBills({
            status,
            search,
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 50,
        });
    }
    async getGovernmentBonds(status, search, page, limit) {
        return this.tradingStatsService.getGovernmentBonds({
            status,
            search,
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 50,
        });
    }
    async getRepoAgreements(status, search, page, limit) {
        return this.tradingStatsService.getRepoAgreements({
            status,
            search,
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 50,
        });
    }
    async getCorporateBondIssues(status, search, page, limit) {
        return this.tradingStatsService.getCorporateBondIssues({
            status,
            search,
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 50,
        });
    }
};
exports.AdminTradingController = AdminTradingController;
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get trading statistics', description: 'Get trading statistics for admin dashboard' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminTradingController.prototype, "getTradingStats", null);
__decorate([
    (0, common_1.Get)('treasury-bills'),
    (0, swagger_1.ApiOperation)({ summary: 'Get treasury bills', description: 'Get treasury bills auctions list with filters' }),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], AdminTradingController.prototype, "getTreasuryBills", null);
__decorate([
    (0, common_1.Get)('government-bonds'),
    (0, swagger_1.ApiOperation)({ summary: 'Get government bonds', description: 'Get government bonds auctions list with filters' }),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], AdminTradingController.prototype, "getGovernmentBonds", null);
__decorate([
    (0, common_1.Get)('repos'),
    (0, swagger_1.ApiOperation)({ summary: 'Get repo agreements', description: 'Get repo agreements list with filters' }),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], AdminTradingController.prototype, "getRepoAgreements", null);
__decorate([
    (0, common_1.Get)('corporate-bonds'),
    (0, swagger_1.ApiOperation)({ summary: 'Get corporate bonds', description: 'Get corporate bond issues list with filters' }),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], AdminTradingController.prototype, "getCorporateBondIssues", null);
exports.AdminTradingController = AdminTradingController = __decorate([
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, ip_whitelist_guard_1.IpWhitelistGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.SUPER_ADMIN, client_1.UserRole.ADMIN, client_1.UserRole.DEVELOPER, client_1.UserRole.ANALYST, client_1.UserRole.PRIMARY_DEALER),
    (0, swagger_1.ApiTags)('Admin Trading'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/trading'),
    __metadata("design:paramtypes", [trading_stats_service_1.TradingStatsService])
], AdminTradingController);
//# sourceMappingURL=trading.controller.js.map