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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const admin_service_1 = require("./admin.service");
const bog_compliance_service_1 = require("../bog/bog-compliance.service");
const csd_file_service_1 = require("./csd-file.service");
const at_guard_1 = require("../common/guards/at.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const ip_whitelist_guard_1 = require("../common/guards/ip-whitelist.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
let AdminController = class AdminController {
    adminService;
    bogComplianceService;
    csdFileService;
    constructor(adminService, bogComplianceService, csdFileService) {
        this.adminService = adminService;
        this.bogComplianceService = bogComplianceService;
        this.csdFileService = csdFileService;
    }
    getDashboardOverview() {
        return this.adminService.getDashboardOverview();
    }
    getUserStats() {
        return this.adminService.getUserStats();
    }
    getUsers(query) {
        return this.adminService.getUsers(query);
    }
    getCsdAccounts(query) {
        return this.adminService.getCsdAccounts(query);
    }
    getCsdStats() {
        return this.adminService.getCsdStats();
    }
    getUserById(userId) {
        return this.adminService.getUserById(userId);
    }
    updateUserStatus(userId, updateUserStatusDto) {
        return this.adminService.updateUserStatus(userId, updateUserStatusDto);
    }
    updateUserRole(userId, role, updatedBy) {
        return this.adminService.updateUserRole(userId, role, updatedBy);
    }
    updateUser(userId, updateData, updatedBy) {
        return this.adminService.updateUser(userId, updateData, updatedBy);
    }
    activateUser(userId, activatedBy) {
        return this.adminService.activateUser(userId, activatedBy);
    }
    suspendUser(userId, reason, suspendedBy) {
        return this.adminService.suspendUser(userId, reason, suspendedBy);
    }
    deactivateUser(userId, reason, deactivatedBy) {
        return this.adminService.deactivateUser(userId, reason, deactivatedBy);
    }
    deleteUser(userId, deletedBy) {
        return this.adminService.deleteUser(userId, deletedBy);
    }
    getSystemSettings() {
        return this.adminService.getSystemSettings();
    }
    updateSystemSettings(settings) {
        return this.adminService.updateSystemSettings(settings);
    }
    getAuctions(query) {
        return this.adminService.getAuctions(query);
    }
    getAuctionById(auctionId) {
        return this.adminService.getAuctionById(auctionId);
    }
    createAuction(auctionData, createdBy) {
        return this.adminService.createAuction(auctionData, createdBy);
    }
    updateAuction(auctionId, updateData, updatedBy) {
        return this.adminService.updateAuction(auctionId, updateData, updatedBy);
    }
    openAuction(auctionId, openedBy) {
        return this.adminService.openAuction(auctionId, openedBy);
    }
    closeAuction(auctionId, closedBy) {
        return this.adminService.closeAuction(auctionId, closedBy);
    }
    processAuctionResults(auctionId, results, processedBy) {
        return this.adminService.processAuctionResults(auctionId, results, processedBy);
    }
    getAuctionBids(auctionId) {
        return this.adminService.getAuctionBids(auctionId);
    }
    getPdSubmissions(query) {
        return this.adminService.getPdSubmissions(query);
    }
    getPdSubmissionById(id) {
        return this.adminService.getPdSubmissionById(id);
    }
    createPdSubmissionFromAuction(auctionId, createdBy) {
        return this.adminService.createPdSubmissionFromAuction(auctionId, createdBy);
    }
    submitPdSubmissionToBog(id, submittedBy) {
        return this.adminService.submitPdSubmissionToBog(id, submittedBy);
    }
    getReports(type, params) {
        return this.adminService.getReports(type, params);
    }
    async exportReport(type, params, res) {
        const { buffer, filename } = await this.adminService.exportReport(type, params);
        res.set({
            'Content-Disposition': `attachment; filename="${filename}"`,
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        res.send(buffer);
    }
    async getSettlementBatches(query) {
        return this.adminService.getSettlementBatches(query);
    }
    async getSettlementBatch(id) {
        return this.adminService.getSettlementBatch(id);
    }
    async getSettlementInstructions(batchId) {
        return this.adminService.getSettlementInstructions(batchId);
    }
    async createSettlementBatch(data) {
        return this.adminService.createSettlementBatch(data);
    }
    async generateSettlementInstructions(data) {
        return this.bogComplianceService.generateSettlementInstructions(data);
    }
    async generateCsdFile(batchId) {
        const csvBuffer = await this.csdFileService.generateCsdFile(batchId);
        return {
            success: true,
            batchId,
            fileSize: csvBuffer.length,
            message: 'CSD file generated successfully',
        };
    }
    async downloadCsdFile(batchId, res) {
        const csvBuffer = await this.csdFileService.generateCsdFile(batchId);
        const filename = `CSD_SETTLEMENT_${batchId}_${new Date().toISOString().split('T')[0]}.csv`;
        res.set({
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="${filename}"`,
        });
        res.send(csvBuffer);
    }
    async uploadToCsd(batchId) {
        return this.adminService.uploadSettlementBatchToCsd(batchId);
    }
    async confirmSettlement(batchId) {
        return this.adminService.confirmSettlementBatch(batchId);
    }
    async getPendingSettlements(query) {
        return this.adminService.getPendingSettlements(query);
    }
    getAuditLogs(query) {
        return this.adminService.getAuditLogs(query);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('dashboard/overview'),
    (0, swagger_1.ApiOperation)({ summary: 'Get dashboard overview', description: 'Get admin dashboard statistics and overview data' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getDashboardOverview", null);
__decorate([
    (0, common_1.Get)('users/stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user statistics', description: 'Get user registration and status statistics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getUserStats", null);
__decorate([
    (0, common_1.Get)('users'),
    (0, swagger_1.ApiOperation)({ summary: 'List users', description: 'Get paginated list of all users with optional filters' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Get)('users/csd'),
    (0, swagger_1.ApiOperation)({ summary: 'Get CSD accounts', description: 'Get all CSD (Central Securities Depository) accounts' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getCsdAccounts", null);
__decorate([
    (0, common_1.Get)('users/csd/stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get CSD statistics', description: 'Get CSD account statistics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getCsdStats", null);
__decorate([
    (0, common_1.Get)('users/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user by ID', description: 'Get detailed user information by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getUserById", null);
__decorate([
    (0, common_1.Put)('users/:id/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user status', description: 'Update user account status (activate, suspend, reject)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateUserStatus", null);
__decorate([
    (0, common_1.Put)('users/:id/role'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user role', description: 'Change user role (USER, ADMIN, SUPER_ADMIN, PRIMARY_DEALER)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('role')),
    __param(2, (0, common_1.Body)('updatedBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateUserRole", null);
__decorate([
    (0, common_1.Put)('users/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user', description: 'Update user profile information' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Body)('updatedBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateUser", null);
__decorate([
    (0, common_1.Post)('users/:id/activate'),
    (0, swagger_1.ApiOperation)({ summary: 'Activate user', description: 'Activate a pending or suspended user account' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('activatedBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "activateUser", null);
__decorate([
    (0, common_1.Post)('users/:id/suspend'),
    (0, swagger_1.ApiOperation)({ summary: 'Suspend user', description: 'Suspend a user account with a reason' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('reason')),
    __param(2, (0, common_1.Body)('suspendedBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "suspendUser", null);
__decorate([
    (0, common_1.Post)('users/:id/deactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate user', description: 'Deactivate a user account with a reason' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('reason')),
    __param(2, (0, common_1.Body)('deactivatedBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deactivateUser", null);
__decorate([
    (0, common_1.Delete)('users/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete user', description: 'Permanently delete a user account' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('deletedBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteUser", null);
__decorate([
    (0, common_1.Get)('system/settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Get system settings', description: 'Get all system configuration settings' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getSystemSettings", null);
__decorate([
    (0, common_1.Put)('system/settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Update system settings', description: 'Update system configuration settings' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateSystemSettings", null);
__decorate([
    (0, common_1.Get)('auctions'),
    (0, swagger_1.ApiOperation)({ summary: 'List auctions', description: 'Get paginated list of all auctions' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getAuctions", null);
__decorate([
    (0, common_1.Get)('auctions/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get auction by ID', description: 'Get detailed auction information' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getAuctionById", null);
__decorate([
    (0, common_1.Post)('auctions'),
    (0, swagger_1.ApiOperation)({ summary: 'Create auction', description: 'Create a new treasury securities auction' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createAuction", null);
__decorate([
    (0, common_1.Put)('auctions/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update auction', description: 'Update auction details' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateAuction", null);
__decorate([
    (0, common_1.Post)('auctions/:id/open'),
    (0, swagger_1.ApiOperation)({ summary: 'Open auction for bidding', description: 'Open an auction to accept bids' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "openAuction", null);
__decorate([
    (0, common_1.Post)('auctions/:id/close'),
    (0, swagger_1.ApiOperation)({ summary: 'Close auction', description: 'Close an auction and stop accepting bids' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "closeAuction", null);
__decorate([
    (0, common_1.Post)('auctions/:id/results'),
    (0, swagger_1.ApiOperation)({ summary: 'Process auction results', description: 'Process and publish auction results and allocations' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "processAuctionResults", null);
__decorate([
    (0, common_1.Get)('auctions/:id/bids'),
    (0, swagger_1.ApiOperation)({ summary: 'Get auction bids', description: 'Get all bids for a specific auction' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getAuctionBids", null);
__decorate([
    (0, common_1.Get)('pd-submissions'),
    (0, swagger_1.ApiOperation)({ summary: 'List PD submissions', description: 'Get all Primary Dealer omnibus submissions' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getPdSubmissions", null);
__decorate([
    (0, common_1.Get)('pd-submissions/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get PD submission by ID', description: 'Get detailed PD submission information' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getPdSubmissionById", null);
__decorate([
    (0, common_1.Post)('pd-submissions/aggregate'),
    (0, swagger_1.ApiOperation)({ summary: 'Aggregate PD submission', description: 'Create an omnibus PD submission from auction bids' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)('auctionId')),
    __param(1, (0, common_1.Body)('createdBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createPdSubmissionFromAuction", null);
__decorate([
    (0, common_1.Post)('pd-submissions/:id/submit'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit PD submission to BoG', description: 'Submit the PD omnibus submission to Bank of Ghana' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('submittedBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "submitPdSubmissionToBog", null);
__decorate([
    (0, common_1.Get)('reports/:type'),
    (0, swagger_1.ApiOperation)({ summary: 'Get reports', description: 'Get reports by type (transactions, compliance, user-activity, etc.)' }),
    __param(0, (0, common_1.Param)('type')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getReports", null);
__decorate([
    (0, common_1.Get)('reports/:type/export'),
    (0, swagger_1.ApiOperation)({ summary: 'Export report', description: 'Export a report as Excel file' }),
    (0, common_1.Header)('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
    __param(0, (0, common_1.Param)('type')),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "exportReport", null);
__decorate([
    (0, common_1.Get)('settlements/batches'),
    (0, swagger_1.ApiOperation)({ summary: 'Get settlement batches', description: 'Get all settlement batches' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSettlementBatches", null);
__decorate([
    (0, common_1.Get)('settlements/batches/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get settlement batch', description: 'Get a specific settlement batch by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSettlementBatch", null);
__decorate([
    (0, common_1.Get)('settlements/batches/:id/instructions'),
    (0, swagger_1.ApiOperation)({ summary: 'Get settlement instructions', description: 'Get settlement instructions for a batch' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSettlementInstructions", null);
__decorate([
    (0, common_1.Post)('settlements/batches'),
    (0, swagger_1.ApiOperation)({ summary: 'Create settlement batch', description: 'Create a new settlement batch' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createSettlementBatch", null);
__decorate([
    (0, common_1.Post)('settlements/generate'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate settlement instructions', description: 'Generate CSD settlement instructions from auction results' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "generateSettlementInstructions", null);
__decorate([
    (0, common_1.Post)('settlements/batches/:id/generate-file'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate CSD file', description: 'Generate a CSD-compatible settlement file' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "generateCsdFile", null);
__decorate([
    (0, common_1.Get)('settlements/batches/:id/download'),
    (0, swagger_1.ApiOperation)({ summary: 'Download CSD file', description: 'Download the generated CSD settlement file as CSV' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "downloadCsdFile", null);
__decorate([
    (0, common_1.Post)('settlements/batches/:id/upload'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload to CSD', description: 'Upload settlement batch to CSD system' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "uploadToCsd", null);
__decorate([
    (0, common_1.Post)('settlements/batches/:id/confirm'),
    (0, swagger_1.ApiOperation)({ summary: 'Confirm settlement', description: 'Confirm a settlement batch has been processed' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "confirmSettlement", null);
__decorate([
    (0, common_1.Get)('settlements/pending'),
    (0, swagger_1.ApiOperation)({ summary: 'Get pending settlements', description: 'Get all pending settlement batches' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getPendingSettlements", null);
__decorate([
    (0, common_1.Get)('audit-logs'),
    (0, swagger_1.ApiOperation)({ summary: 'Get audit logs', description: 'Get system audit logs with optional filters' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getAuditLogs", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, ip_whitelist_guard_1.IpWhitelistGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.SUPER_ADMIN, client_1.UserRole.ADMIN),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.Controller)('admin'),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => bog_compliance_service_1.BogComplianceService))),
    __metadata("design:paramtypes", [admin_service_1.AdminService,
        bog_compliance_service_1.BogComplianceService,
        csd_file_service_1.CsdFileService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map