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
exports.UserContractsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_service_1 = require("../admin/contracts/contracts.service");
const at_guard_1 = require("../common/guards/at.guard");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
let UserContractsController = class UserContractsController {
    contractsService;
    constructor(contractsService) {
        this.contractsService = contractsService;
    }
    async getUserContracts(userId) {
        const contracts = await this.contractsService.getUserContracts(userId, 1, 50);
        return contracts;
    }
    async getContract(contractId, userId) {
        const contract = await this.contractsService.getContractById(contractId, userId);
        return contract;
    }
    async downloadContractPDF(contractId, userId, res) {
        await this.contractsService.getContractById(contractId, userId);
        const pdfBuffer = await this.contractsService.downloadContractPDF(contractId);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="contract-${contractId}.pdf"`);
        res.send(pdfBuffer);
    }
};
exports.UserContractsController = UserContractsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get user contracts' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contracts retrieved successfully' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserContractsController.prototype, "getUserContracts", null);
__decorate([
    (0, common_1.Get)(':contractId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get contract by ID' }),
    (0, swagger_1.ApiParam)({ name: 'contractId', description: 'Contract ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contract retrieved successfully' }),
    __param(0, (0, common_1.Param)('contractId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UserContractsController.prototype, "getContract", null);
__decorate([
    (0, common_1.Get)(':contractId/pdf'),
    (0, swagger_1.ApiOperation)({ summary: 'Download contract PDF' }),
    (0, swagger_1.ApiParam)({ name: 'contractId', description: 'Contract ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'PDF downloaded successfully' }),
    __param(0, (0, common_1.Param)('contractId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], UserContractsController.prototype, "downloadContractPDF", null);
exports.UserContractsController = UserContractsController = __decorate([
    (0, swagger_1.ApiTags)('Contracts'),
    (0, common_1.Controller)('api/v1/contracts'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    __metadata("design:paramtypes", [contracts_service_1.ContractsService])
], UserContractsController);
//# sourceMappingURL=contracts.controller.js.map