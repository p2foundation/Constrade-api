import { TransactionType } from '@prisma/client';
export declare class CreatePaymentDto {
    amount: number;
    type: TransactionType;
    paymentMethod: string;
    bankAccountId?: string;
    metadata?: Record<string, any>;
}
