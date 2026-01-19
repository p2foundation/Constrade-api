import { BidType } from '@prisma/client';
export declare class CreateBidDto {
    auctionId: string;
    type: BidType;
    amount: number;
    yield?: number;
}
