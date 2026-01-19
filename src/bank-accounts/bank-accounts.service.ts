import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBankAccountDto } from './dto/create-bank-account.dto';
import { UpdateBankAccountDto } from './dto/update-bank-account.dto';

@Injectable()
export class BankAccountService {
  private readonly logger = new Logger(BankAccountService.name);

  constructor(private prisma: PrismaService) {}

  async createBankAccount(userId: string, createBankAccountDto: CreateBankAccountDto) {
    const { bankName, accountName, accountNumber, branchCode } = createBankAccountDto;

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if bank account already exists
    const existingAccount = await this.prisma.bankAccount.findFirst({
      where: {
        userId,
        accountNumber,
        bankName,
      },
    });

    if (existingAccount) {
      throw new BadRequestException('Bank account already exists');
    }

    // If this is the first account, make it default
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

  async getUserBankAccounts(userId: string) {
    return this.prisma.bankAccount.findMany({
      where: { userId },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  async getBankAccountById(accountId: string, userId?: string, isAdmin: boolean = false) {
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
      throw new NotFoundException('Bank account not found');
    }

    // Check permissions
    if (!isAdmin && bankAccount.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return bankAccount;
  }

  async updateBankAccount(accountId: string, userId: string, updateBankAccountDto: UpdateBankAccountDto) {
    const bankAccount = await this.prisma.bankAccount.findFirst({
      where: {
        id: accountId,
        userId,
      },
    });

    if (!bankAccount) {
      throw new NotFoundException('Bank account not found');
    }

    const updatedAccount = await this.prisma.bankAccount.update({
      where: { id: accountId },
      data: updateBankAccountDto,
    });

    this.logger.log(`User ${userId} updated bank account ${accountId}`);
    return updatedAccount;
  }

  async deleteBankAccount(accountId: string, userId: string) {
    const bankAccount = await this.prisma.bankAccount.findFirst({
      where: {
        id: accountId,
        userId,
      },
    });

    if (!bankAccount) {
      throw new NotFoundException('Bank account not found');
    }

    // Check if account has pending transactions
    const pendingTransactions = await this.prisma.transaction.findFirst({
      where: {
        bankAccountId: accountId,
        status: 'PENDING',
      },
    });

    if (pendingTransactions) {
      throw new BadRequestException('Cannot delete bank account with pending transactions');
    }

    // If this is the default account, make another account default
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

  async setDefaultBankAccount(accountId: string, userId: string) {
    const bankAccount = await this.prisma.bankAccount.findFirst({
      where: {
        id: accountId,
        userId,
      },
    });

    if (!bankAccount) {
      throw new NotFoundException('Bank account not found');
    }

    // Remove default from all other accounts
    await this.prisma.bankAccount.updateMany({
      where: {
        userId,
        isDefault: true,
      },
      data: {
        isDefault: false,
      },
    });

    // Set this account as default
    const updatedAccount = await this.prisma.bankAccount.update({
      where: { id: accountId },
      data: { isDefault: true },
    });

    this.logger.log(`User ${userId} set bank account ${accountId} as default`);
    return updatedAccount;
  }

  async getSupportedBanks() {
    // List of supported Ghanaian banks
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

  async validateBankAccount(bankName: string, accountNumber: string) {
    // In a real implementation, this would validate with the bank's API
    // For now, we'll do basic validation
    const supportedBanks = await this.getSupportedBanks();
    const isBankSupported = supportedBanks.some(bank => bank.name === bankName);

    if (!isBankSupported) {
      throw new BadRequestException('Bank is not supported');
    }

    // Basic account number validation (Ghana typically uses 10-13 digits)
    const accountNumberRegex = /^\d{10,13}$/;
    if (!accountNumberRegex.test(accountNumber)) {
      throw new BadRequestException('Invalid account number format');
    }

    return {
      isValid: true,
      bankName,
      accountNumber,
      accountName: 'Account Holder Name', // In real implementation, this would come from bank API
    };
  }

  async getBankAccountTransactions(accountId: string, userId: string) {
    const bankAccount = await this.prisma.bankAccount.findFirst({
      where: {
        id: accountId,
        userId,
      },
    });

    if (!bankAccount) {
      throw new NotFoundException('Bank account not found');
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

  async checkBankAccountLimits(userId: string) {
    const bankAccounts = await this.prisma.bankAccount.findMany({
      where: { userId },
    });

    const maxAccounts = 5; // Maximum bank accounts per user
    const canAddMore = bankAccounts.length < maxAccounts;

    return {
      currentAccounts: bankAccounts.length,
      maxAccounts,
      canAddMore,
      hasDefaultAccount: bankAccounts.some(account => account.isDefault),
    };
  }
}
