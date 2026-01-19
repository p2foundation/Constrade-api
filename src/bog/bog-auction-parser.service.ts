import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface ParsedAuctionAnnouncement {
  // Core auction details
  tenderNumber: string;
  securityType: string;
  purpose?: string;
  rates: 'COMPETITIVE' | 'NON_COMPETITIVE' | 'BOTH';
  
  // Timing information
  announcementDate: Date;
  bidSubmissionDeadline?: Date;
  settlementDate?: Date;
  auctionDate?: Date;
  
  // Auction parameters
  bidTypes: {
    competitive: boolean;
    nonCompetitive: boolean;
  };
  
  // Eligibility and trading
  eligibility: {
    participants: string[];
    isInterbankOnly: boolean;
    customerBidsAllowed: boolean;
  };
  secondaryMarketTrading: boolean;
  
  // Additional terms
  additionalTerms?: string[];
  importantNotes?: string[];
  
  // Metadata
  source: string;
  extractedAt: Date;
  confidence: number; // 0-1 confidence score for parsing quality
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

@Injectable()
export class BogAuctionParserService {
  private readonly logger = new Logger(BogAuctionParserService.name);

  constructor(
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Parse structured auction announcement data
   * This handles digital feeds, API responses, or structured text
   */
  async parseStructuredAnnouncement(
    announcementData: any,
    source: string,
  ): Promise<ParsingResult> {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    try {
      this.logger.log(`Parsing structured announcement from ${source}`);
      
      // Extract basic required fields
      const tenderNumber = this.extractTenderNumber(announcementData);
      const securityType = this.extractSecurityType(announcementData);
      const bidSubmissionDeadline = this.extractBidSubmissionDeadline(announcementData);
      const settlementDate = this.extractSettlementDate(announcementData);
      
      // Validation
      if (!tenderNumber) errors.push('Tender number is required');
      if (!securityType) errors.push('Security type is required');
      if (!bidSubmissionDeadline) errors.push('Bid submission deadline is required');
      if (!settlementDate) errors.push('Settlement date is required');
      
      if (errors.length > 0 || !bidSubmissionDeadline || !settlementDate) {
        return { success: false, errors, warnings };
      }
      
      // Extract optional fields
      const purpose = this.extractPurpose(announcementData);
      const rates = this.extractRates(announcementData);
      const auctionDate = this.extractAuctionDate(announcementData);
      const bidTypes = this.extractBidTypes(announcementData);
      const eligibility = this.extractEligibility(announcementData);
      const secondaryMarketTrading = this.extractSecondaryMarketTrading(announcementData);
      const additionalTerms = this.extractAdditionalTerms(announcementData);
      const importantNotes = this.extractImportantNotes(announcementData);
      
      // Calculate confidence score
      const confidence = this.calculateConfidence({
        tenderNumber,
        securityType,
        bidSubmissionDeadline,
        settlementDate,
        purpose,
        rates,
        auctionDate,
        bidTypes,
        eligibility,
        secondaryMarketTrading,
      });
      
      const parsedAnnouncement: ParsedAuctionAnnouncement = {
        tenderNumber,
        securityType,
        purpose,
        rates,
        announcementDate: new Date(),
        bidSubmissionDeadline,
        settlementDate,
        auctionDate,
        bidTypes,
        eligibility,
        secondaryMarketTrading,
        additionalTerms,
        importantNotes,
        source,
        extractedAt: new Date(),
        confidence,
      };
      
      this.logger.log(`Successfully parsed announcement: ${tenderNumber} with confidence ${confidence}`);
      
      return {
        success: true,
        announcement: parsedAnnouncement,
        errors,
        warnings,
      };
      
    } catch (error) {
      this.logger.error('Error parsing structured announcement', error);
      errors.push(`Parsing error: ${error.message}`);
      return { success: false, errors, warnings };
    }
  }

  /**
   * Parse PDF announcement (future implementation)
   * This will handle PDF documents using OCR or text extraction
   */
  async parsePdfAnnouncement(
    pdfBuffer: Buffer,
    source: string,
  ): Promise<ParsingResult> {
    // TODO: Implement PDF parsing using libraries like pdf-parse or pdf2pic
    this.logger.warn('PDF parsing not yet implemented');
    return {
      success: false,
      errors: ['PDF parsing not yet implemented'],
      warnings: [],
    };
  }

  /**
   * Stage parsed announcement for admin review
   * This prevents parsing errors from propagating to live auction records
   */
  async stageAnnouncementForReview(
    parsedAnnouncement: ParsedAuctionAnnouncement,
  ): Promise<StagedAuctionRecord> {
    try {
      // Store in staging table (would need to add this to Prisma schema)
      const stagedRecord = {
        id: `stage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        parsedData: parsedAnnouncement,
        status: 'PENDING_REVIEW' as const,
        createdAt: new Date(),
      };
      
      // Log the staging operation
      this.logger.log(`Staged announcement ${parsedAnnouncement.tenderNumber} for review with ID: ${stagedRecord.id}`);
      
      this.logger.log(`Staged announcement ${parsedAnnouncement.tenderNumber} for review`);
      
      return stagedRecord;
      
    } catch (error) {
      this.logger.error('Error staging announcement for review', error);
      throw error;
    }
  }

  /**
   * Get all staged announcements pending review
   */
  async getStagedAnnouncements(): Promise<StagedAuctionRecord[]> {
    // TODO: Implement database query for staged records
    this.logger.warn('Staged announcements query not yet implemented');
    return [];
  }

  /**
   * Approve a staged announcement and create actual auction record
   */
  async approveStagedAnnouncement(
    stagedId: string,
    approvedBy: string,
  ): Promise<void> {
    try {
      // TODO: Implement approval workflow
      // 1. Get staged record
      // 2. Create actual auction record in auctions table
      // 3. Update staged record status
      // 4. Log the approval
      
      this.logger.log(`Approved staged announcement ${stagedId} by ${approvedBy}`);
      
    } catch (error) {
      this.logger.error('Error approving staged announcement', error);
      throw error;
    }
  }

  /**
   * Reject a staged announcement
   */
  async rejectStagedAnnouncement(
    stagedId: string,
    rejectedBy: string,
    reason: string,
  ): Promise<void> {
    try {
      // TODO: Implement rejection workflow
      // 1. Get staged record
      // 2. Update status to REJECTED with reason
      // 3. Log the rejection
      
      this.logger.log(`Rejected staged announcement ${stagedId} by ${rejectedBy}: ${reason}`);
      
    } catch (error) {
      this.logger.error('Error rejecting staged announcement', error);
      throw error;
    }
  }

  // Private extraction methods
  private extractTenderNumber(data: any): string {
    return data.tenderNumber || data['Tender Number'] || data.tender_id || '';
  }

  private extractSecurityType(data: any): string {
    return data.securityType || data['Security Type'] || data.instrument || '';
  }

  private extractPurpose(data: any): string | undefined {
    return data.purpose || data.Purpose || data.objective;
  }

  private extractRates(data: any): 'COMPETITIVE' | 'NON_COMPETITIVE' | 'BOTH' {
    const rates = data.rates || data.Rates || data.rate_type;
    if (typeof rates === 'string') {
      if (rates.toLowerCase().includes('competitive')) return 'COMPETITIVE';
      if (rates.toLowerCase().includes('non')) return 'NON_COMPETITIVE';
      if (rates.toLowerCase().includes('both')) return 'BOTH';
    }
    return 'COMPETITIVE'; // Default
  }

  private extractBidSubmissionDeadline(data: any): Date | undefined {
    const deadline = data.bidSubmissionDeadline || data['Bid Submission Deadline'] || data.deadline;
    return deadline ? new Date(deadline) : undefined;
  }

  private extractSettlementDate(data: any): Date | undefined {
    const settlement = data.settlementDate || data['Settlement Date'] || data.settlement;
    return settlement ? new Date(settlement) : undefined;
  }

  private extractAuctionDate(data: any): Date | undefined {
    const auction = data.auctionDate || data['Auction Date'] || data.auction;
    return auction ? new Date(auction) : undefined;
  }

  private extractBidTypes(data: any): { competitive: boolean; nonCompetitive: boolean } {
    const competitive = data.competitiveBids !== false;
    const nonCompetitive = data.nonCompetitiveBids === true || data.bidTypes?.includes('non-competitive');
    return { competitive, nonCompetitive };
  }

  private extractEligibility(data: any): { participants: string[]; isInterbankOnly: boolean; customerBidsAllowed: boolean } {
    const participants = data.eligibleParticipants || data.eligibility || ['All banks'];
    const isInterbankOnly = data.isInterbankOnly === true || data.securityType?.includes('BOG BILL');
    const customerBidsAllowed = data.customerBidsAllowed !== false && !isInterbankOnly;
    
    return {
      participants: Array.isArray(participants) ? participants : [participants],
      isInterbankOnly,
      customerBidsAllowed,
    };
  }

  private extractSecondaryMarketTrading(data: any): boolean {
    return data.secondaryMarketTrading === true || data.trading === true;
  }

  private extractAdditionalTerms(data: any): string[] {
    const terms = data.additionalTerms || data.terms || [];
    return Array.isArray(terms) ? terms : terms ? [terms] : [];
  }

  private extractImportantNotes(data: any): string[] {
    const notes = data.importantNotes || data.notes || [];
    return Array.isArray(notes) ? notes : notes ? [notes] : [];
  }

  private calculateConfidence(fields: Record<string, any>): number {
    let confidence = 0;
    let totalFields = 0;
    
    // Required fields have higher weight
    const requiredFields = ['tenderNumber', 'securityType', 'bidSubmissionDeadline', 'settlementDate'];
    const optionalFields = ['purpose', 'rates', 'auctionDate', 'bidTypes', 'eligibility', 'secondaryMarketTrading'];
    
    requiredFields.forEach(field => {
      totalFields += 2;
      if (fields[field]) confidence += 2;
    });
    
    optionalFields.forEach(field => {
      totalFields += 1;
      if (fields[field]) confidence += 1;
    });
    
    return totalFields > 0 ? confidence / totalFields : 0;
  }
}
