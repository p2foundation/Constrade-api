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
var BankAccountService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankAccountService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let BankAccountService = BankAccountService_1 = class BankAccountService {
    prisma;
    logger = new common_1.Logger(BankAccountService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createBankAccount(userId, createBankAccountDto) {
        const { bankName, accountName, accountNumber, branchCode } = createBankAccountDto;
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const existingAccount = await this.prisma.bankAccount.findFirst({
            where: {
                userId,
                accountNumber,
                bankName,
            },
        });
        if (existingAccount) {
            throw new common_1.BadRequestException('Bank account already exists');
        }
        const existingAccounts = await this.prisma.bankAccount.findMany({
            where: { userId },
        });
        const isDefault = existingAccounts.length === 0;
        const bankAccount = await this.prisma.bankAccount.create({
            data: {
                userId,
                bankName,
                accountName,
                accountNumber,
                branchCode,
                isDefault,
            },
        });
        this.logger.log(`User ${userId} added bank account: ${bankName} - ${accountNumber}`);
        return bankAccount;
    }
    async getUserBankAccounts(userId) {
        return this.prisma.bankAccount.findMany({
            where: { userId },
            orderBy: [
                { isDefault: 'desc' },
                { createdAt: 'desc' },
            ],
        });
    }
    async getBankAccountById(accountId, userId, isAdmin = false) {
        const bankAccount = await this.prisma.bankAccount.findUnique({
            where: { id: accountId },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        if (!bankAccount) {
            throw new common_1.NotFoundException('Bank account not found');
        }
        if (!isAdmin && bankAccount.userId !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return bankAccount;
    }
    async updateBankAccount(accountId, userId, updateBankAccountDto) {
        const bankAccount = await this.prisma.bankAccount.findFirst({
            where: {
                id: accountId,
                userId,
            },
        });
        if (!bankAccount) {
            throw new common_1.NotFoundException('Bank account not found');
        }
        const updatedAccount = await this.prisma.bankAccount.update({
            where: { id: accountId },
            data: updateBankAccountDto,
        });
        this.logger.log(`User ${userId} updated bank account ${accountId}`);
        return updatedAccount;
    }
    async deleteBankAccount(accountId, userId) {
        const bankAccount = await this.prisma.bankAccount.findFirst({
            where: {
                id: accountId,
                userId,
            },
        });
        if (!bankAccount) {
            throw new common_1.NotFoundException('Bank account not found');
        }
        const pendingTransactions = await this.prisma.transaction.findFirst({
            where: {
                bankAccountId: accountId,
                status: 'PENDING',
            },
        });
        if (pendingTransactions) {
            throw new common_1.BadRequestException('Cannot delete bank account with pending transactions');
        }
        if (bankAccount.isDefault) {
            const otherAccounts = await this.prisma.bankAccount.findMany({
                where: {
                    userId,
                    id: { not: accountId },
                },
            });
            if (otherAccounts.length > 0) {
                await this.prisma.bankAccount.update({
                    where: { id: otherAccounts[0].id },
                    data: { isDefault: true },
                });
            }
        }
        await this.prisma.bankAccount.delete({
            where: { id: accountId },
        });
        this.logger.log(`User ${userId} deleted bank account ${accountId}`);
        return { message: 'Bank account deleted successfully' };
    }
    async setDefaultBankAccount(accountId, userId) {
        const bankAccount = await this.prisma.bankAccount.findFirst({
            where: {
                id: accountId,
                userId,
            },
        });
        if (!bankAccount) {
            throw new common_1.NotFoundException('Bank account not found');
        }
        await this.prisma.bankAccount.updateMany({
            where: {
                userId,
                isDefault: true,
            },
            data: {
                isDefault: false,
            },
        });
        const updatedAccount = await this.prisma.bankAccount.update({
            where: { id: accountId },
            data: { isDefault: true },
        });
        this.logger.log(`User ${userId} set bank account ${accountId} as default`);
        return updatedAccount;
    }
    async getSupportedBanks() {
        return [
            {
                code: 'GCB',
                name: 'GCB Bank',
                branches: ['Head Office', 'Accra', 'Kumasi', 'Takoradi'],
            },
            {
                code: 'ECO',
                name: 'Ecobank Ghana',
                branches: ['Head Office', 'Accra', 'Kumasi', 'Tema'],
            },
            {
                code: 'SCB',
                name: 'Standard Chartered Ghana',
                branches: ['Head Office', 'Accra', 'Kumasi', 'Tema'],
            },
            {
                code: 'BAR',
                name: 'Barclays Ghana',
                branches: ['Head Office', 'Accra', 'Kumasi'],
            },
            {
                code: 'CAL',
                name: 'CAL Bank',
                branches: ['Head Office', 'Accra', 'Tema'],
            },
            {
                code: 'FID',
                name: 'Fidelity Bank',
                branches: ['Head Office', 'Accra', 'Kumasi'],
            },
            {
                code: 'ZEN',
                name: 'Zenith Bank',
                branches: ['Head Office', 'Accra', 'Kumasi'],
            },
            {
                code: 'UBA',
                name: 'UBA Ghana',
                branches: ['Head Office', 'Accra', 'Kumasi'],
            },
            {
                code: 'ACC',
                name: 'Access Bank',
                branches: ['Head Office', 'Accra', 'Kumasi'],
            },
            {
                code: 'GTB',
                name: 'Guaranty Trust Bank',
                branches: ['Head Office', 'Accra', 'Kumasi'],
            },
        ];
    }
    async validateBankAccount(bankName, accountNumber) {
        const supportedBanks = await this.getSupportedBanks();
        const isBankSupported = supportedBanks.some(bank => bank.name === bankName);
        if (!isBankSupported) {
            throw new common_1.BadRequestException('Bank is not supported');
        }
        const accountNumberRegex = /^\d{10,13}$/;
        if (!accountNumberRegex.test(accountNumber)) {
            throw new common_1.BadRequestException('Invalid account number format');
        }
        return {
            isValid: true,
            bankName,
            accountNumber,
            accountName: 'Account Holder Name',
        };
    }
    async getBankAccountTransactions(accountId, userId) {
        const bankAccount = await this.prisma.bankAccount.findFirst({
            where: {
                id: accountId,
                userId,
            },
        });
        if (!bankAccount) {
            throw new common_1.NotFoundException('Bank account not found');
        }
        return this.prisma.transaction.findMany({
            where: {
                bankAccountId: accountId,
            },
            include: {
                security: {
                    select: {
                        id: true,
                        name: true,
                        code: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async checkBankAccountLimits(userId) {
        const bankAccounts = await this.prisma.bankAccount.findMany({
            where: { userId },
        });
        const maxAccounts = 5;
        const canAddMore = bankAccounts.length < maxAccounts;
        return {
            currentAccounts: bankAccounts.length,
            maxAccounts,
            canAddMore,
            hasDefaultAccount: bankAccounts.some(account => account.isDefault),
        };
    }
};
exports.BankAccountService = BankAccountService;
exports.BankAccountService = BankAccountService = BankAccountService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BankAccountService);
//# sourceMappingURL=bank-accounts.service.js.map