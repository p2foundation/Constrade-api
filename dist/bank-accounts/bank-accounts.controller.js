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
exports.BankAccountController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const bank_accounts_service_1 = require("./bank-accounts.service");
const create_bank_account_dto_1 = require("./dto/create-bank-account.dto");
const update_bank_account_dto_1 = require("./dto/update-bank-account.dto");
const at_guard_1 = require("../common/guards/at.guard");
const get_current_user_id_decorator_1 = require("../common/decorators/get-current-user-id.decorator");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
let BankAccountController = class BankAccountController {
    bankAccountService;
    constructor(bankAccountService) {
        this.bankAccountService = bankAccountService;
    }
    createBankAccount(createBankAccountDto, userId) {
        return this.bankAccountService.createBankAccount(userId, createBankAccountDto);
    }
    getUserBankAccounts(userId) {
        return this.bankAccountService.getUserBankAccounts(userId);
    }
    getSupportedBanks() {
        return this.bankAccountService.getSupportedBanks();
    }
    checkBankAccountLimits(userId) {
        return this.bankAccountService.checkBankAccountLimits(userId);
    }
    validateBankAccount(bankName, accountNumber) {
        return this.bankAccountService.validateBankAccount(bankName, accountNumber);
    }
    getBankAccountById(accountId, userId) {
        return this.bankAccountService.getBankAccountById(accountId, userId);
    }
    getBankAccountTransactions(accountId, userId) {
        return this.bankAccountService.getBankAccountTransactions(accountId, userId);
    }
    updateBankAccount(accountId, updateBankAccountDto, userId) {
        return this.bankAccountService.updateBankAccount(accountId, userId, updateBankAccountDto);
    }
    setDefaultBankAccount(accountId, userId) {
        return this.bankAccountService.setDefaultBankAccount(accountId, userId);
    }
    deleteBankAccount(accountId, userId) {
        return this.bankAccountService.deleteBankAccount(accountId, userId);
    }
    getBankAccountForReview(accountId) {
        return this.bankAccountService.getBankAccountById(accountId, undefined, true);
    }
};
exports.BankAccountController = BankAccountController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Add bank account', description: 'Link a new bank account for deposits and withdrawals' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Bank account created successfully' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_bank_account_dto_1.CreateBankAccountDto, String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "createBankAccount", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get user bank accounts', description: 'Get all linked bank accounts for the authenticated user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of bank accounts' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "getUserBankAccounts", null);
__decorate([
    (0, common_1.Get)('supported-banks'),
    (0, swagger_1.ApiOperation)({ summary: 'Get supported banks', description: 'Get list of supported banks in Ghana' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of supported banks' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "getSupportedBanks", null);
__decorate([
    (0, common_1.Get)('limits'),
    (0, swagger_1.ApiOperation)({ summary: 'Check bank account limits', description: 'Check how many bank accounts the user can add' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Bank account limits' }),
    __param(0, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "checkBankAccountLimits", null);
__decorate([
    (0, common_1.Get)('validate'),
    (0, swagger_1.ApiOperation)({ summary: 'Validate bank account', description: 'Validate a bank account number with a specific bank' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Validation result' }),
    __param(0, (0, common_1.Query)('bankName')),
    __param(1, (0, common_1.Query)('accountNumber')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "validateBankAccount", null);
__decorate([
    (0, common_1.Get)(':accountId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get bank account by ID', description: 'Get details of a specific linked bank account' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Bank account details' }),
    __param(0, (0, common_1.Param)('accountId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "getBankAccountById", null);
__decorate([
    (0, common_1.Get)(':accountId/transactions'),
    (0, swagger_1.ApiOperation)({ summary: 'Get bank account transactions', description: 'Get transaction history for a specific bank account' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of transactions' }),
    __param(0, (0, common_1.Param)('accountId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "getBankAccountTransactions", null);
__decorate([
    (0, common_1.Put)(':accountId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update bank account', description: 'Update details of a linked bank account' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Bank account updated' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('accountId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_bank_account_dto_1.UpdateBankAccountDto, String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "updateBankAccount", null);
__decorate([
    (0, common_1.Put)(':accountId/set-default'),
    (0, swagger_1.ApiOperation)({ summary: 'Set default bank account', description: 'Set a bank account as the default for transactions' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Default bank account updated' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('accountId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "setDefaultBankAccount", null);
__decorate([
    (0, common_1.Delete)(':accountId'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete bank account', description: 'Remove a linked bank account' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Bank account deleted' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('accountId')),
    __param(1, (0, get_current_user_id_decorator_1.GetCurrentUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "deleteBankAccount", null);
__decorate([
    (0, common_1.Get)('admin/:accountId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get bank account for review (Admin)', description: 'Admin endpoint to review any bank account' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Bank account details' }),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN),
    __param(0, (0, common_1.Param)('accountId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BankAccountController.prototype, "getBankAccountForReview", null);
exports.BankAccountController = BankAccountController = __decorate([
    (0, swagger_1.ApiTags)('Bank Accounts'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('bank-accounts'),
    (0, common_1.UseGuards)(at_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [bank_accounts_service_1.BankAccountService])
], BankAccountController);
//# sourceMappingURL=bank-accounts.controller.js.map