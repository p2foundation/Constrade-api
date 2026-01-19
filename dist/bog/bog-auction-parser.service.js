"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var BogAuctionParserService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BogAuctionParserService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let BogAuctionParserService = BogAuctionParserService_1 = class BogAuctionParserService {
    prisma;
    logger = new common_1.Logger(BogAuctionParserService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async parseStructuredAnnouncement(announcementData, source) {
        const errors = [];
        const warnings = [];
        try {
            this.logger.log(`Parsing structured announcement from ${source}`);
            const tenderNumber = this.extractTenderNumber(announcementData);
            const securityType = this.extractSecurityType(announcementData);
            const bidSubmissionDeadline = this.extractBidSubmissionDeadline(announcementData);
            const settlementDate = this.extractSettlementDate(announcementData);
            if (!tenderNumber)
                errors.push('Tender number is required');
            if (!securityType)
                errors.push('Security type is required');
            if (!bidSubmissionDeadline)
                errors.push('Bid submission deadline is required');
            if (!settlementDate)
                errors.push('Settlement date is required');
            if (errors.length > 0 || !bidSubmissionDeadline || !settlementDate) {
                return { success: false, errors, warnings };
            }
            const purpose = this.extractPurpose(announcementData);
            const rates = this.extractRates(announcementData);
            const auctionDate = this.extractAuctionDate(announcementData);
            const bidTypes = this.extractBidTypes(announcementData);
            const eligibility = this.extractEligibility(announcementData);
            const secondaryMarketTrading = this.extractSecondaryMarketTrading(announcementData);
            const additionalTerms = this.extractAdditionalTerms(announcementData);
            const importantNotes = this.extractImportantNotes(announcementData);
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
            const parsedAnnouncement = {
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
        }
        catch (error) {
            this.logger.error('Error parsing structured announcement', error);
            errors.push(`Parsing error: ${error.message}`);
            return { success: false, errors, warnings };
        }
    }
    async parsePdfAnnouncement(pdfBuffer, source) {
        this.logger.warn('PDF parsing not yet implemented');
        return {
            success: false,
            errors: ['PDF parsing not yet implemented'],
            warnings: [],
        };
    }
    async stageAnnouncementForReview(parsedAnnouncement) {
        try {
            const stagedRecord = {
                id: `stage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                parsedData: parsedAnnouncement,
                status: 'PENDING_REVIEW',
                createdAt: new Date(),
            };
            this.logger.log(`Staged announcement ${parsedAnnouncement.tenderNumber} for review with ID: ${stagedRecord.id}`);
            this.logger.log(`Staged announcement ${parsedAnnouncement.tenderNumber} for review`);
            return stagedRecord;
        }
        catch (error) {
            this.logger.error('Error staging announcement for review', error);
            throw error;
        }
    }
    async getStagedAnnouncements() {
        this.logger.warn('Staged announcements query not yet implemented');
        return [];
    }
    async approveStagedAnnouncement(stagedId, approvedBy) {
        try {
            this.logger.log(`Approved staged announcement ${stagedId} by ${approvedBy}`);
        }
        catch (error) {
            this.logger.error('Error approving staged announcement', error);
            throw error;
        }
    }
    async rejectStagedAnnouncement(stagedId, rejectedBy, reason) {
        try {
            this.logger.log(`Rejected staged announcement ${stagedId} by ${rejectedBy}: ${reason}`);
        }
        catch (error) {
            this.logger.error('Error rejecting staged announcement', error);
            throw error;
        }
    }
    extractTenderNumber(data) {
        return data.tenderNumber || data['Tender Number'] || data.tender_id || '';
    }
    extractSecurityType(data) {
        return data.securityType || data['Security Type'] || data.instrument || '';
    }
    extractPurpose(data) {
        return data.purpose || data.Purpose || data.objective;
    }
    extractRates(data) {
        const rates = data.rates || data.Rates || data.rate_type;
        if (typeof rates === 'string') {
            if (rates.toLowerCase().includes('competitive'))
                return 'COMPETITIVE';
            if (rates.toLowerCase().includes('non'))
                return 'NON_COMPETITIVE';
            if (rates.toLowerCase().includes('both'))
                return 'BOTH';
        }
        return 'COMPETITIVE';
    }
    extractBidSubmissionDeadline(data) {
        const deadline = data.bidSubmissionDeadline || data['Bid Submission Deadline'] || data.deadline;
        return deadline ? new Date(deadline) : undefined;
    }
    extractSettlementDate(data) {
        const settlement = data.settlementDate || data['Settlement Date'] || data.settlement;
        return settlement ? new Date(settlement) : undefined;
    }
    extractAuctionDate(data) {
        const auction = data.auctionDate || data['Auction Date'] || data.auction;
        return auction ? new Date(auction) : undefined;
    }
    extractBidTypes(data) {
        const competitive = data.competitiveBids !== false;
        const nonCompetitive = data.nonCompetitiveBids === true || data.bidTypes?.includes('non-competitive');
        return { competitive, nonCompetitive };
    }
    extractEligibility(data) {
        const participants = data.eligibleParticipants || data.eligibility || ['All banks'];
        const isInterbankOnly = data.isInterbankOnly === true || data.securityType?.includes('BOG BILL');
        const customerBidsAllowed = data.customerBidsAllowed !== false && !isInterbankOnly;
        return {
            participants: Array.isArray(participants) ? participants : [participants],
            isInterbankOnly,
            customerBidsAllowed,
        };
    }
    extractSecondaryMarketTrading(data) {
        return data.secondaryMarketTrading === true || data.trading === true;
    }
    extractAdditionalTerms(data) {
        const terms = data.additionalTerms || data.terms || [];
        return Array.isArray(terms) ? terms : terms ? [terms] : [];
    }
    extractImportantNotes(data) {
        const notes = data.importantNotes || data.notes || [];
        return Array.isArray(notes) ? notes : notes ? [notes] : [];
    }
    calculateConfidence(fields) {
        let confidence = 0;
        let totalFields = 0;
        const requiredFields = ['tenderNumber', 'securityType', 'bidSubmissionDeadline', 'settlementDate'];
        const optionalFields = ['purpose', 'rates', 'auctionDate', 'bidTypes', 'eligibility', 'secondaryMarketTrading'];
        requiredFields.forEach(field => {
            totalFields += 2;
            if (fields[field])
                confidence += 2;
        });
        optionalFields.forEach(field => {
            totalFields += 1;
            if (fields[field])
                confidence += 1;
        });
        return totalFields > 0 ? confidence / totalFields : 0;
    }
};
exports.BogAuctionParserService = BogAuctionParserService;
exports.BogAuctionParserService = BogAuctionParserService = BogAuctionParserService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BogAuctionParserService);
//# sourceMappingURL=bog-auction-parser.service.js.map