import { PrismaService } from '../prisma/prisma.service';
import { BogService } from './bog.service';
import { NotificationService } from '../notification/notification.service';
import { ContractsService } from '../admin/contracts/contracts.service';
import { CreateClientOrderDto } from './dto/create-client-order.dto';
import { CreatePdSubmissionDto } from './dto/create-pd-submission.dto';
import { AuctionResultDto } from './dto/auction-result.dto';
import { CreateSettlementInstructionDto } from './dto/create-settlement-instruction.dto';
import { AuditService } from '../common/services/audit.service';
export declare class BogComplianceService {
    private prisma;
    private bogService;
    private notificationService;
    private contractsService;
    private auditService;
    private readonly logger;
    private readonly pdCode;
    constructor(prisma: PrismaService, bogService: BogService, notificationService: NotificationService, contractsService: ContractsService, auditService: AuditService);
    captureClientOrder(userId: string, dto: CreateClientOrderDto): Promise<{
        bidId: string;
        status: string;
        earmarked: boolean;
        earmarkReference: string | null;
        message: string;
    }>;
    createPdSubmission(dto: CreatePdSubmissionDto): Promise<{
        pdSubmissionId: string;
        omnibusReference: string;
        bidCount: number;
        totalAmount: number;
        status: string;
        bogRequestId: string;
    }>;
    processAuctionResult(dto: AuctionResultDto): Promise<{
        auctionId: string;
        status: string;
        pdAllocations: number;
        message: string;
    }>;
    generateSettlementInstructions(dto: CreateSettlementInstructionDto): Promise<{
        csdBatchId: string;
        instructionCount: number;
        status: string;
        instructions: {
            id: any;
            reference: any;
            csdAccountNumber: any;
            amount: any;
        }[];
    }>;
    generateCsdSettlementFile(csdBatchId: string): Promise<string>;
    confirmSettlement(settlementId: string): Promise<{
        settlementId: string;
        status: string;
        message: string;
    }>;
    private checkFundsAvailability;
    private earmarkFunds;
    private releaseEarmarkedFunds;
    private createBogApiLog;
}
