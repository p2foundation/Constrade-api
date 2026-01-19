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
exports.KycController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const kyc_service_1 = require("./kyc.service");
const create_kyc_document_dto_1 = require("./dto/create-kyc-document.dto");
const update_kyc_status_dto_1 = require("./dto/update-kyc-status.dto");
const submit_kyc_dto_1 = require("./dto/submit-kyc.dto");
const at_guard_1 = require("../common/guards/at.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
let KycController = class KycController {
    kycService;
    constructor(kycService) {
        this.kycService = kycService;
    }
    uploadDocument(createKycDocumentDto, userId, file) {
        const documentUrl = file ? `/uploads/${file.filename}` : createKycDocumentDto.documentUrl;
        return this.kycService.uploadDocument(userId, {
            ...createKycDocumentDto,
            documentUrl,
        });
    }
    getUserDocuments(userId) {
        return this.kycService.getUserDocuments(userId);
    }
    getDocument(id, userId) {
        return this.kycService.getDocumentById(id, userId);
    }
    reuploadDocument(id, userId, file) {
        const documentUrl = file ? `/uploads/${file.filename}` : '';
        return this.kycService.reuploadDocument(id, userId, documentUrl);
    }
    deleteDocument(id, userId) {
        return this.kycService.deleteUserDocument(id, userId);
    }
    getRequiredDocuments(role = 'USER') {
        return this.kycService.getRequiredDocumentsList(role);
    }
    validateGhanaCard(cardNumber) {
        const isValid = this.kycService.validateGhanaCardNumber(cardNumber);
        return { isValid, cardNumber };
    }
    validateTin(tinNumber) {
        const isValid = this.kycService.validateTinNumber(tinNumber);
        return { isValid, tinNumber };
    }
    async submitKyc(userId, submitKycDto) {
        return this.kycService.submitKyc(userId, submitKycDto);
    }
    getPendingApplications() {
        return this.kycService.getPendingKycApplications();
    }
    getStatistics() {
        return this.kycService.getKycStatistics();
    }
    getDocumentForReview(id) {
        return this.kycService.getDocumentById(id, undefined, true);
    }
    updateDocumentStatus(id, updateKycStatusDto, reviewerId) {
        return this.kycService.updateDocumentStatus(id, updateKycStatusDto, reviewerId);
    }
};
exports.KycController = KycController;
__decorate([
    (0, common_1.Post)('upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('document')),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_kyc_document_dto_1.CreateKycDocumentDto, String, Object]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "uploadDocument", null);
__decorate([
    (0, common_1.Get)('documents'),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "getUserDocuments", null);
__decorate([
    (0, common_1.Get)('document/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "getDocument", null);
__decorate([
    (0, common_1.Post)('document/:id/reupload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('document')),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "reuploadDocument", null);
__decorate([
    (0, common_1.Delete)('document/:id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "deleteDocument", null);
__decorate([
    (0, common_1.Get)('required-documents'),
    __param(0, (0, common_1.Query)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "getRequiredDocuments", null);
__decorate([
    (0, common_1.Get)('validate/ghana-card/:cardNumber'),
    __param(0, (0, common_1.Param)('cardNumber')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "validateGhanaCard", null);
__decorate([
    (0, common_1.Get)('validate/tin/:tinNumber'),
    __param(0, (0, common_1.Param)('tinNumber')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "validateTin", null);
__decorate([
    (0, common_1.Post)('submit'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, submit_kyc_dto_1.SubmitKycDto]),
    __metadata("design:returntype", Promise)
], KycController.prototype, "submitKyc", null);
__decorate([
    (0, common_1.Get)('admin/pending'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN, client_1.UserRole.COMPLIANCE_OFFICER),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], KycController.prototype, "getPendingApplications", null);
__decorate([
    (0, common_1.Get)('admin/statistics'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN, client_1.UserRole.COMPLIANCE_OFFICER),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], KycController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Get)('admin/document/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN, client_1.UserRole.COMPLIANCE_OFFICER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "getDocumentForReview", null);
__decorate([
    (0, common_1.Patch)('admin/document/:id/status'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN, client_1.UserRole.COMPLIANCE_OFFICER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_kyc_status_dto_1.UpdateKycStatusDto, String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "updateDocumentStatus", null);
exports.KycController = KycController = __decorate([
    (0, common_1.Controller)('kyc'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [kyc_service_1.KycService])
], KycController);
//# sourceMappingURL=kyc.controller.js.map