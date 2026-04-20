import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { AuditService } from '../common/services/audit.service';
export declare class PaymentService {
    private prisma;
    private notificationService;
    private auditService;
    private readonly logger;
    constructor(prisma: PrismaService, notificationService: NotificationService, auditService: AuditService);
    initiatePayment(userId: string, createPaymentDto: CreatePaymentDto): Promise<{
        transaction: {
            user: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
            };
            bankAccount: {
                id: string;
                bankName: string;
                accountNumber: string;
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
        };
        paymentResult: any;
    }>;
    confirmPayment(reference: string, paymentData: any): Promise<{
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
    }>;
    failPayment(reference: string, reason: string): Promise<{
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
    }>;
    getUserTransactions(userId: string, status?: string): Promise<({
        bankAccount: {
            id: string;
            bankName: string;
            accountNumber: string;
        } | null;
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
    getTransactionByReference(reference: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
        bankAccount: {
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
        } | null;
        security: {
            id: string;
            createdAt: Date;
            name: string;
            type: import(".prisma/client").$Enums.SecurityType;
            updatedAt: Date;
            code: string;
            issueDate: Date;
            maturityDate: Date;
            couponRate: number | null;
            faceValue: number;
            minDenomination: number;
            isActive: boolean;
            creditRating: string | null;
            haircutPercent: number | null;
            issuerName: string | null;
            repoRate: number | null;
            sector: string | null;
            prospectusUrl: string | null;
        } | null;
        auction: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.AuctionStatus;
            updatedAt: Date;
            auctionCode: string | null;
            securityId: string;
            announcementDate: Date | null;
            biddingOpenDate: Date | null;
            biddingCloseDate: Date | null;
            targetAmount: number;
            auctionDate: Date;
            settlementDate: Date;
            minBidAmount: number;
            maxBidAmount: number | null;
            notes: string | null;
            totalBids: number;
            totalAmount: number;
            cutoffYield: number | null;
            cutoffPrice: number | null;
            weightedAvgYield: number | null;
        } | null;
        bid: {
            id: string;
            createdAt: Date;
            userId: string;
            type: import(".prisma/client").$Enums.BidType;
            status: string;
            updatedAt: Date;
            csdAccountNumber: string | null;
            notes: string | null;
            auctionId: string;
            amount: number;
            yield: number | null;
            allocatedAmount: number | null;
            allocatedYield: number | null;
            isWinning: boolean;
            earmarkReference: string | null;
            fundsEarmarked: boolean;
            pdSubmissionId: string | null;
        } | null;
        holding: {
            id: string;
            createdAt: Date;
            userId: string;
            updatedAt: Date;
            securityId: string;
            amount: number;
            maturityDate: Date;
            couponRate: number | null;
            isMatured: boolean;
            purchaseDate: Date;
            nextCouponDate: Date | null;
            isRedeemed: boolean;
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
    }>;
    processRefund(transactionId: string, reason: string): Promise<{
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
    }>;
    getPaymentMethods(): Promise<{
        mobileMoney: {
            providers: string[];
            enabled: boolean;
            limits: {
                min: number;
                max: number;
            };
        };
        bankTransfer: {
            enabled: boolean;
            limits: {
                min: number;
                max: number;
            };
            banks: string[];
        };
    }>;
    reconcilePayments(): Promise<{
        processed: number;
        results: {
            reference: string;
            action: string;
            reason?: string;
        }[];
    }>;
    private initiateMobileMoneyPayment;
    private initiateBankTransfer;
    private processCompletedTransaction;
    private checkExternalPaymentStatus;
    private generateTransactionReference;
    private getTransactionDescription;
    handleMobileMoneyWebhook(webhookData: any): Promise<{
        received: boolean;
    }>;
    handleBankTransferWebhook(webhookData: any): Promise<{
        received: boolean;
    }>;
    getPaymentStatistics(): Promise<{
        totalTransactions: number;
        completedTransactions: number;
        pendingTransactions: number;
        failedTransactions: number;
        successRate: number;
        totalVolume: number;
    }>;
}
