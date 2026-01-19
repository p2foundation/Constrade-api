import { PrismaService } from '../prisma/prisma.service';
import { ContractsService } from '../admin/contracts/contracts.service';
interface FeeBreakdown {
    commission: number;
    stampDuty: number;
    secFee: number;
    gseFee: number;
    totalFees: number;
}
export declare class MatchingEngineService {
    private prisma;
    private contractsService;
    private readonly logger;
    private readonly FEE_RATES;
    constructor(prisma: PrismaService, contractsService: ContractsService);
    matchOrder(order: any): Promise<any[]>;
    executeMarketOrder(order: any): Promise<any[]>;
    executeLimitOrder(order: any): Promise<any[]>;
    private getOppositeOrders;
    private createTrade;
    private updateOrderQuantities;
    private updatePositions;
    private updatePosition;
    private updateMarketData;
    calculateFees(amount: number): FeeBreakdown;
    private generateTradeNumber;
}
export {};
