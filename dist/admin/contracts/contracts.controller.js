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
var ContractsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContractsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_service_1 = require("./contracts.service");
const contracts_dto_1 = require("./dto/contracts.dto");
let ContractsController = ContractsController_1 = class ContractsController {
    contractsService;
    logger = new common_1.Logger(ContractsController_1.name);
    constructor(contractsService) {
        this.contractsService = contractsService;
    }
    async generateContract(generateContractDto) {
        try {
            this.logger.log(`Generating contract for transaction: ${generateContractDto.transactionId}`);
            const contract = await this.contractsService.generateContract(generateContractDto);
            return {
                success: true,
                message: 'Contract generated successfully',
                data: contract
            };
        }
        catch (error) {
            this.logger.error('Failed to generate contract:', error);
            throw new common_1.HttpException(error.message || 'Failed to generate contract', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getTransactionContract(transactionId) {
        try {
            const contract = await this.contractsService.getTransactionContract(transactionId);
            if (!contract) {
                throw new common_1.HttpException('Contract not found', common_1.HttpStatus.NOT_FOUND);
            }
            return {
                success: true,
                data: contract
            };
        }
        catch (error) {
            this.logger.error('Failed to get transaction contract:', error);
            throw new common_1.HttpException(error.message || 'Failed to retrieve contract', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getUserContracts(userId, page = 1, limit = 20) {
        try {
            const contracts = await this.contractsService.getUserContracts(userId, page, limit);
            return {
                success: true,
                data: contracts
            };
        }
        catch (error) {
            this.logger.error('Failed to get user contracts:', error);
            throw new common_1.HttpException(error.message || 'Failed to retrieve user contracts', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async generateTransactionReport(reportDto) {
        try {
            this.logger.log(`Generating transaction report for period: ${reportDto.startDate} to ${reportDto.endDate}`);
            const report = await this.contractsService.generateTransactionReport(reportDto);
            return {
                success: true,
                message: 'Report generated successfully',
                data: report
            };
        }
        catch (error) {
            this.logger.error('Failed to generate transaction report:', error);
            throw new common_1.HttpException(error.message || 'Failed to generate report', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async generateComplianceReport(startDate, endDate, userId) {
        try {
            this.logger.log('Generating compliance report');
            const report = await this.contractsService.generateComplianceReport({
                startDate,
                endDate,
                userId
            });
            return {
                success: true,
                message: 'Compliance report generated successfully',
                data: report
            };
        }
        catch (error) {
            this.logger.error('Failed to generate compliance report:', error);
            throw new common_1.HttpException(error.message || 'Failed to generate compliance report', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async generateBatchContracts(body) {
        try {
            this.logger.log(`Generating batch contracts for ${body.transactionIds.length} transactions`);
            const results = await this.contractsService.generateBatchContracts(body.transactionIds, body.contractType);
            return {
                success: true,
                message: `Generated ${results.successful} contracts successfully`,
                data: results
            };
        }
        catch (error) {
            this.logger.error('Failed to generate batch contracts:', error);
            throw new common_1.HttpException(error.message || 'Failed to generate batch contracts', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async generateAuctionContracts(auctionId) {
        try {
            this.logger.log(`Generating allocation contracts for auction ${auctionId}`);
            const results = await this.contractsService.generateAuctionAllocationContracts(auctionId);
            return {
                success: true,
                message: `Generated ${results.successful} allocation contracts`,
                data: results
            };
        }
        catch (error) {
            this.logger.error('Failed to generate auction contracts:', error);
            throw new common_1.HttpException(error.message || 'Failed to generate auction contracts', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async downloadContract(contractId, res) {
        try {
            const pdfBuffer = await this.contractsService.downloadContractPDF(contractId);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="contract-${contractId}.pdf"`);
            res.send(pdfBuffer);
        }
        catch (error) {
            this.logger.error('Failed to download contract:', error);
            throw new common_1.HttpException(error.message || 'Failed to download contract', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getContract(contractId) {
        try {
            const contract = await this.contractsService.getContractById(contractId);
            return {
                success: true,
                data: contract
            };
        }
        catch (error) {
            this.logger.error('Failed to get contract:', error);
            throw new common_1.HttpException(error.message || 'Failed to retrieve contract', common_1.HttpStatus.NOT_FOUND);
        }
    }
};
exports.ContractsController = ContractsController;
__decorate([
    (0, common_1.Post)('generate'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate contract for transaction' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contract generated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Transaction not found' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [contracts_dto_1.GenerateContractDto]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "generateContract", null);
__decorate([
    (0, common_1.Get)('transaction/:transactionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get transaction contract' }),
    (0, swagger_1.ApiParam)({ name: 'transactionId', description: 'Transaction ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contract retrieved successfully' }),
    __param(0, (0, common_1.Param)('transactionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "getTransactionContract", null);
__decorate([
    (0, common_1.Get)('user/:userId/contracts'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all contracts for a user' }),
    (0, swagger_1.ApiParam)({ name: 'userId', description: 'User ID' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "getUserContracts", null);
__decorate([
    (0, common_1.Post)('report/transactions'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate transaction report' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Report generated successfully' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [contracts_dto_1.TransactionReportDto]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "generateTransactionReport", null);
__decorate([
    (0, common_1.Get)('report/compliance'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate compliance report' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, description: 'Start date' }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, description: 'End date' }),
    (0, swagger_1.ApiQuery)({ name: 'userId', required: false, description: 'Specific user ID' }),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __param(2, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "generateComplianceReport", null);
__decorate([
    (0, common_1.Post)('batch/generate'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate contracts for multiple transactions' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "generateBatchContracts", null);
__decorate([
    (0, common_1.Post)('auction/:auctionId/generate-allocation-contracts'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate allocation contracts for all winning bids in an auction' }),
    (0, swagger_1.ApiParam)({ name: 'auctionId', description: 'Auction ID' }),
    __param(0, (0, common_1.Param)('auctionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "generateAuctionContracts", null);
__decorate([
    (0, common_1.Get)('download/:contractId'),
    (0, swagger_1.ApiOperation)({ summary: 'Download contract PDF' }),
    (0, swagger_1.ApiParam)({ name: 'contractId', description: 'Contract ID' }),
    __param(0, (0, common_1.Param)('contractId')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "downloadContract", null);
__decorate([
    (0, common_1.Get)(':contractId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get contract by ID' }),
    (0, swagger_1.ApiParam)({ name: 'contractId', description: 'Contract ID' }),
    __param(0, (0, common_1.Param)('contractId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "getContract", null);
exports.ContractsController = ContractsController = ContractsController_1 = __decorate([
    (0, swagger_1.ApiTags)('Admin Contracts'),
    (0, common_1.Controller)('api/v1/admin/contracts'),
    __metadata("design:paramtypes", [contracts_service_1.ContractsService])
], ContractsController);
//# sourceMappingURL=contracts.controller.js.map