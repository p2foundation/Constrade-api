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
const swagger_1 = require("@nestjs/swagger");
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
    (0, swagger_1.ApiOperation)({ summary: 'Submit auction schedule to BoG', description: 'Submit the auction schedule to Bank of Ghana for approval' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Auction schedule submitted' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitAuctionSchedule", null);
__decorate([
    (0, common_1.Post)('auctions/:auctionId/bids'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit omnibus bids to BoG', description: 'Submit aggregated PD bids to Bank of Ghana for an auction' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Bids submitted successfully' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('auctionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitBids", null);
__decorate([
    (0, common_1.Get)('auctions/:auctionId/results'),
    (0, swagger_1.ApiOperation)({ summary: 'Get auction results from BoG', description: 'Retrieve auction results and allocations from Bank of Ghana' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Auction results' }),
    __param(0, (0, common_1.Param)('auctionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "getAuctionResults", null);
__decorate([
    (0, common_1.Post)('settlement/instructions'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit settlement instructions', description: 'Submit CSD settlement instructions to Bank of Ghana' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Settlement instructions submitted' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitSettlementInstructions", null);
__decorate([
    (0, common_1.Get)('market/data'),
    (0, swagger_1.ApiOperation)({ summary: 'Get BoG market data', description: 'Get current market data from Bank of Ghana' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Market data' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BogController.prototype, "getMarketData", null);
__decorate([
    (0, common_1.Post)('reports/weekly-position'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit weekly position statement', description: 'Submit weekly position statement to BoG as required by regulation' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Report submitted' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitWeeklyPositionStatement", null);
__decorate([
    (0, common_1.Post)('reports/monthly-compliance'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit monthly compliance report', description: 'Submit monthly compliance report to BoG' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Report submitted' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "submitMonthlyComplianceReport", null);
__decorate([
    (0, common_1.Post)('csd/sync'),
    (0, swagger_1.ApiOperation)({ summary: 'Sync CSD registry', description: 'Synchronize the Central Securities Depository registry' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'CSD registry synced' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BogController.prototype, "syncCsdRegistry", null);
__decorate([
    (0, common_1.Post)('investors/validate'),
    (0, swagger_1.ApiOperation)({ summary: 'Validate investor with BoG', description: 'Validate an investor against BoG/CSD records' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Validation result' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BogController.prototype, "validateInvestor", null);
__decorate([
    (0, common_1.Get)('status'),
    (0, swagger_1.ApiOperation)({ summary: 'Get BoG integration status', description: 'Check the status of the BoG integration connection' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Integration status' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BogController.prototype, "getBogStatus", null);
__decorate([
    (0, common_1.Post)('test-connection'),
    (0, swagger_1.ApiOperation)({ summary: 'Test BoG connection', description: 'Test connectivity to Bank of Ghana systems' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Connection test result' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BogController.prototype, "testConnection", null);
exports.BogController = BogController = __decorate([
    (0, swagger_1.ApiTags)('Bank of Ghana (BoG) Integration'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('bog'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    __metadata("design:paramtypes", [bog_service_1.BogService])
], BogController);
//# sourceMappingURL=bog.controller.js.map