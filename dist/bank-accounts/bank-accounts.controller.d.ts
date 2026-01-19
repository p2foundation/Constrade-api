import { BankAccountService } from './bank-accounts.service';
import { CreateBankAccountDto } from './dto/create-bank-account.dto';
import { UpdateBankAccountDto } from './dto/update-bank-account.dto';
export declare class BankAccountController {
    private readonly bankAccountService;
    constructor(bankAccountService: BankAccountService);
    createBankAccount(createBankAccountDto: CreateBankAccountDto, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        bankName: string;
        accountName: string;
        accountNumber: string;
        branchCode: string | null;
        isDefault: boolean;
        isVerified: boolean;
    }>;
    getUserBankAccounts(userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        bankName: string;
        accountName: string;
        accountNumber: string;
        branchCode: string | null;
        isDefault: boolean;
        isVerified: boolean;
    }[]>;
    getSupportedBanks(): Promise<{
        code: string;
        name: string;
        branches: string[];
    }[]>;
    checkBankAccountLimits(userId: string): Promise<{
        currentAccounts: number;
        maxAccounts: number;
        canAddMore: boolean;
        hasDefaultAccount: boolean;
    }>;
    validateBankAccount(bankName: string, accountNumber: string): Promise<{
        isValid: boolean;
        bankName: string;
        accountNumber: string;
        accountName: string;
    }>;
    getBankAccountById(accountId: string, userId: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        bankName: string;
        accountName: string;
        accountNumber: string;
        branchCode: string | null;
        isDefault: boolean;
        isVerified: boolean;
    }>;
    getBankAccountTransactions(accountId: string, userId: string): Promise<({
        security: {
            id: string;
            name: string;
            code: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        type: import(".prisma/client").$Enums.TransactionType;
        status: string;
        updatedAt: Date;
        securityId: string | null;
        auctionId: string | null;
        amount: number;
        bidId: string | null;
        reference: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        bankAccountId: string | null;
        holdingId: string | null;
        processedAt: Date | null;
        corporateBondAllocationId: string | null;
        repoAgreementId: string | null;
    })[]>;
    updateBankAccount(accountId: string, updateBankAccountDto: UpdateBankAccountDto, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        bankName: string;
        accountName: string;
        accountNumber: string;
        branchCode: string | null;
        isDefault: boolean;
        isVerified: boolean;
    }>;
    setDefaultBankAccount(accountId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        bankName: string;
        accountName: string;
        accountNumber: string;
        branchCode: string | null;
        isDefault: boolean;
        isVerified: boolean;
    }>;
    deleteBankAccount(accountId: string, userId: string): Promise<{
        message: string;
    }>;
    getBankAccountForReview(accountId: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        bankName: string;
        accountName: string;
        accountNumber: string;
        branchCode: string | null;
        isDefault: boolean;
        isVerified: boolean;
    }>;
}
