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
exports.SettlementController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const settlement_service_1 = require("./settlement.service");
const at_guard_1 = require("../common/guards/at.guard");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
const public_decorator_1 = require("../common/decorators/public.decorator");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
let SettlementController = class SettlementController {
    settlementService;
    constructor(settlementService) {
        this.settlementService = settlementService;
    }
    getBankDetails() {
        return this.settlementService.getSettlementBankDetails();
    }
    getTimeline() {
        return this.settlementService.getSettlementTimeline();
    }
    getMySettlements(userId) {
        return this.settlementService.getUserPendingSettlements(userId);
    }
    getAllPendingSettlements(page, limit) {
        return this.settlementService.getAllPendingSettlements(page ? parseInt(page) : 1, limit ? parseInt(limit) : 50);
    }
    confirmSettlement(allotmentId, body) {
        return this.settlementService.confirmSettlement(allotmentId, body.paymentReference);
    }
    distributeContractNotes(auctionId) {
        return this.settlementService.distributeContractNotes(auctionId);
    }
    getAuctionSettlementSummary(auctionId) {
        return this.settlementService.getAuctionSettlementSummary(auctionId);
    }
};
exports.SettlementController = SettlementController;
__decorate([
    (0, common_1.Get)('bank-details'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get settlement bank details', description: 'Get Constant Capital settlement bank account details for fund transfers.' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Bank details retrieved successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SettlementController.prototype, "getBankDetails", null);
__decorate([
    (0, common_1.Get)('timeline'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get settlement timeline', description: 'Get the auction and settlement activity timeline.' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Timeline retrieved successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SettlementController.prototype, "getTimeline", null);
__decorate([
    (0, common_1.Get)('my-settlements'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, swagger_1.ApiOperation)({ summary: 'Get my pending settlements', description: 'Get all pending settlements for the authenticated user.' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Settlements retrieved successfully' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SettlementController.prototype, "getMySettlements", null);
__decorate([
    (0, common_1.Get)('admin/pending'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all pending settlements (Admin)', description: 'Get all pending settlements across all users.' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Settlements retrieved successfully' }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], SettlementController.prototype, "getAllPendingSettlements", null);
__decorate([
    (0, common_1.Post)('admin/confirm/:allotmentId'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Confirm settlement (Admin)', description: 'Confirm that payment has been received for an allotment.' }),
    (0, swagger_1.ApiParam)({ name: 'allotmentId', description: 'Allotment ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Settlement confirmed successfully' }),
    __param(0, (0, common_1.Param)('allotmentId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SettlementController.prototype, "confirmSettlement", null);
__decorate([
    (0, common_1.Post)('admin/distribute-notes/:auctionId'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Distribute contract notes (Admin)', description: 'Send contract notes via email to all allocated users for an auction.' }),
    (0, swagger_1.ApiParam)({ name: 'auctionId', description: 'Auction ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contract notes distributed' }),
    __param(0, (0, common_1.Param)('auctionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SettlementController.prototype, "distributeContractNotes", null);
__decorate([
    (0, common_1.Get)('admin/auction-summary/:auctionId'),
    (0, common_1.UseGuards)(at_guard_1.AtGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, swagger_1.ApiOperation)({ summary: 'Get auction settlement summary (Admin)', description: 'Get settlement summary for a specific auction.' }),
    (0, swagger_1.ApiParam)({ name: 'auctionId', description: 'Auction ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Summary retrieved successfully' }),
    __param(0, (0, common_1.Param)('auctionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SettlementController.prototype, "getAuctionSettlementSummary", null);
exports.SettlementController = SettlementController = __decorate([
    (0, swagger_1.ApiTags)('Settlement'),
    (0, common_1.Controller)('settlement'),
    __metadata("design:paramtypes", [settlement_service_1.SettlementService])
], SettlementController);
//# sourceMappingURL=settlement.controller.js.map