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
exports.BogController = void 0;
const common_1 = require("@nestjs/common");
const bog_service_1 = require("./bog.service");
const at_guard_1 = require("../common/guards/at.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
let BogController = class BogController {
    bogService;
    constructor(bogService) {
        this.bogService = bogService;
    }
    submitAuctionSchedule(auctionData) {
        return this.bogService.submitAuctionSchedule(auctionData);
    }
    submitBids(auctionId) {
        return this.bogService.submitBids(auctionId);
    }
    getAuctionResults(auctionId) {
        return this.bogService.getAuctionResults(auctionId);
    }
    submitSettlementInstructions(settlementData) {
        return this.bogService.submitSettlementInstructions(settlementData);
    }
    getMarketData() {
        return this.bogService.getMarketData();
    }
    submitWeeklyPositionStatement(weekData) {
        return this.bogService.submitWeeklyPositionStatement(weekData);
    }
    submitMonthlyComplianceReport(monthData) {
        return this.bogService.submitMonthlyComplianceReport(monthData);
    }
    syncCsdRegistry() {
        return this.bogService.syncCsdRegistry();
    }
    validateInvestor(investorData) {
        return this.bogService.validateInvestor(investorData);
    }
    getBogStatus() {
        return this.bogService.getBogStatus();
    }
    testConnection() {
        return this.bogService.testConnection();
    }
};
exports.BogController = BogController;
__decorate([
    (0, common_1.Post)('auctions/schedule'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitAuctionSchedule", null);
__decorate([
    (0, common_1.Post)('auctions/:auctionId/bids'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('auctionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitBids", null);
__decorate([
    (0, common_1.Get)('auctions/:auctionId/results'),
    __param(0, (0, common_1.Param)('auctionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "getAuctionResults", null);
__decorate([
    (0, common_1.Post)('settlement/instructions'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitSettlementInstructions", null);
__decorate([
    (0, common_1.Get)('market/data'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BogController.prototype, "getMarketData", null);
__decorate([
    (0, common_1.Post)('reports/weekly-position'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitWeeklyPositionStatement", null);
__decorate([
    (0, common_1.Post)('reports/monthly-compliance'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitMonthlyComplianceReport", null);
__decorate([
    (0, common_1.Post)('csd/sync'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BogController.prototype, "syncCsdRegistry", null);
__decorate([
    (0, common_1.Post)('investors/validate'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "validateInvestor", null);
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BogController.prototype, "getBogStatus", null);
__decorate([
    (0, common_1.Post)('test-connection'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BogController.prototype, "testConnection", null);
exports.BogController = BogController = __decorate([
    (0, common_1.Controller)('bog'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    __metadata("design:paramtypes", [bog_service_1.BogService])
], BogController);
//# sourceMappingURL=bog.controller.js.map