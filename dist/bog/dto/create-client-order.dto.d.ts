import { BidType } from '@prisma/client';
export declare class CreateClientOrderDto {
    auctionId: string;
    securityCode: string;
    bidType: BidType;
    amount: number;
    yield?: number;
    csdAccountNumber: string;
    paymentMethod: string;
    settlementBankAccount?: string;
    autoEarmarkFunds?: boolean;
}
