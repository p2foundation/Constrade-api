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
exports.AdminKycController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const admin_kyc_service_1 = require("./admin-kyc.service");
const update_user_kyc_dto_1 = require("./dto/update-user-kyc.dto");
const at_guard_1 = require("../common/guards/at.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const ip_whitelist_guard_1 = require("../common/guards/ip-whitelist.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
let AdminKycController = class AdminKycController {
    adminKycService;
    constructor(adminKycService) {
        this.adminKycService = adminKycService;
    }
    async getAll(status, accountType, from, to, page, limit) {
        return this.adminKycService.getKycApplications({
            status,
            accountType,
            from,
            to,
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
        });
    }
    async getPending(accountType, page, limit) {
        return this.adminKycService.getKycApplications({
            status: 'PENDING',
            accountType,
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
        });
    }
    async getById(userId) {
        return this.adminKycService.getKycApplicationById(userId);
    }
    async update(userId, updateDto, adminId) {
        return this.adminKycService.updateUserKyc(userId, updateDto, adminId);
    }
    async approve(userId, notes, adminId) {
        return this.adminKycService.approveKyc(userId, adminId, notes);
    }
    async reject(userId, notes, adminId) {
        return this.adminKycService.rejectKyc(userId, adminId, notes);
    }
    async requestInfo(userId, notes, adminId) {
        return this.adminKycService.requestMoreInfo(userId, adminId, notes);
    }
    async createCsdAccount(userId, adminId) {
        return this.adminKycService.createCsdAccount(userId, adminId);
    }
    async requestCsdCreation(userId, adminId) {
        return this.adminKycService.requestCsdAccountCreation(userId, adminId);
    }
};
exports.AdminKycController = AdminKycController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all KYC applications', description: 'Get all KYC applications with optional filters' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of KYC applications' }),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('accountType')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __param(4, (0, common_1.Query)('page')),
    __param(5, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "getAll", null);
__decorate([
    (0, common_1.Get)('pending'),
    (0, swagger_1.ApiOperation)({ summary: 'Get pending KYC applications', description: 'Get KYC applications awaiting review' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of pending KYC applications' }),
    __param(0, (0, common_1.Query)('accountType')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "getPending", null);
__decorate([
    (0, common_1.Get)(':userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get KYC application by user ID', description: 'Get detailed KYC application for a specific user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'KYC application details' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "getById", null);
__decorate([
    (0, common_1.Patch)(':userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user KYC information', description: 'Update KYC data for a specific user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'KYC information updated' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_kyc_dto_1.UpdateUserKycDto, String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':userId/approve'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve KYC', description: 'Approve a user KYC application' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'KYC approved' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)('notes')),
    __param(2, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)(':userId/reject'),
    (0, swagger_1.ApiOperation)({ summary: 'Reject KYC', description: 'Reject a user KYC application with notes' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'KYC rejected' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)('notes')),
    __param(2, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "reject", null);
__decorate([
    (0, common_1.Post)(':userId/request-info'),
    (0, swagger_1.ApiOperation)({ summary: 'Request more information', description: 'Request additional information from the user for KYC' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Information request sent' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)('notes')),
    __param(2, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "requestInfo", null);
__decorate([
    (0, common_1.Post)(':userId/create-csd-account'),
    (0, swagger_1.ApiOperation)({ summary: 'Create CSD account', description: 'Create a CSD account for an approved user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'CSD account created' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "createCsdAccount", null);
__decorate([
    (0, common_1.Post)(':userId/request-csd-creation'),
    (0, swagger_1.ApiOperation)({ summary: 'Request CSD account creation', description: 'Request CSD account creation (sets status to PENDING_CREATION)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'CSD creation requested' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminKycController.prototype, "requestCsdCreation", null);
exports.AdminKycController = AdminKycController = __decorate([
    (0, swagger_1.ApiTags)('Admin KYC'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/kyc'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, ip_whitelist_guard_1.IpWhitelistGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN, client_1.UserRole.COMPLIANCE_OFFICER),
    __metadata("design:paramtypes", [admin_kyc_service_1.AdminKycService])
], AdminKycController);
//# sourceMappingURL=admin-kyc.controller.js.map