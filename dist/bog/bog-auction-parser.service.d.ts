import { PrismaService } from '../prisma/prisma.service';
export interface ParsedAuctionAnnouncement {
    tenderNumber: string;
    securityType: string;
    purpose?: string;
    rates: 'COMPETITIVE' | 'NON_COMPETITIVE' | 'BOTH';
    announcementDate: Date;
    bidSubmissionDeadline?: Date;
    settlementDate?: Date;
    auctionDate?: Date;
    bidTypes: {
        competitive: boolean;
        nonCompetitive: boolean;
    };
    eligibility: {
        participants: string[];
        isInterbankOnly: boolean;
        customerBidsAllowed: boolean;
    };
    secondaryMarketTrading: boolean;
    additionalTerms?: string[];
    importantNotes?: string[];
    source: string;
    extractedAt: Date;
    confidence: number;
}
export interface ParsingResult {
    success: boolean;
    announcement?: ParsedAuctionAnnouncement;
    errors: string[];
    warnings: string[];
}
export interface StagedAuctionRecord {
    id: string;
    parsedData: ParsedAuctionAnnouncement;
    status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
    reviewedBy?: string;
    reviewedAt?: Date;
    rejectionReason?: string;
    createdAt: Date;
}
export declare class BogAuctionParserService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    parseStructuredAnnouncement(announcementData: any, source: string): Promise<ParsingResult>;
    parsePdfAnnouncement(pdfBuffer: Buffer, source: string): Promise<ParsingResult>;
    stageAnnouncementForReview(parsedAnnouncement: ParsedAuctionAnnouncement): Promise<StagedAuctionRecord>;
    getStagedAnnouncements(): Promise<StagedAuctionRecord[]>;
    approveStagedAnnouncement(stagedId: string, approvedBy: string): Promise<void>;
    rejectStagedAnnouncement(stagedId: string, rejectedBy: string, reason: string): Promise<void>;
    private extractTenderNumber;
    private extractSecurityType;
    private extractPurpose;
    private extractRates;
    private extractBidSubmissionDeadline;
    private extractSettlementDate;
    private extractAuctionDate;
    private extractBidTypes;
    private extractEligibility;
    private extractSecondaryMarketTrading;
    private extractAdditionalTerms;
    private extractImportantNotes;
    private calculateConfidence;
}
