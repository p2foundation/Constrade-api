-- Add staging table for parsed auction announcements
-- This allows admin review before creating live auction records

CREATE TABLE "StagedAuctionAnnouncement" (
  "id" TEXT NOT NULL PRIMARY KEY,
  
  -- Parsed data (JSON)
  "tenderNumber" TEXT NOT NULL,
  "securityType" TEXT NOT NULL,
  "purpose" TEXT,
  "rates" TEXT NOT NULL, -- 'COMPETITIVE' | 'NON_COMPETITIVE' | 'BOTH'
  "announcementDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "bidSubmissionDeadline" TIMESTAMP(3) NOT NULL,
  "settlementDate" TIMESTAMP(3) NOT NULL,
  "auctionDate" TIMESTAMP(3),
  "bidTypes" JSONB NOT NULL, -- { competitive: boolean, nonCompetitive: boolean }
  "eligibility" JSONB NOT NULL, -- { participants: string[], isInterbankOnly: boolean, customerBidsAllowed: boolean }
  "secondaryMarketTrading" BOOLEAN NOT NULL DEFAULT false,
  "additionalTerms" JSONB, -- string[]
  "importantNotes" JSONB, -- string[]
  
  -- Metadata
  "source" TEXT NOT NULL,
  "extractedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "confidence" REAL NOT NULL, -- 0-1 confidence score
  
  -- Review workflow
  "status" TEXT NOT NULL DEFAULT 'PENDING_REVIEW', -- 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
  "reviewedBy" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "rejectionReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  
  -- Relations
  "createdById" TEXT,
  "approvedById" TEXT,
  
  CONSTRAINT "StagedAuctionAnnouncement_status_check" CHECK ("status" IN ('PENDING_REVIEW', 'APPROVED', 'REJECTED')),
  CONSTRAINT "StagedAuctionAnnouncement_rates_check" CHECK ("rates" IN ('COMPETITIVE', 'NON_COMPETITIVE', 'BOTH')),
  CONSTRAINT "StagedAuctionAnnouncement_confidence_check" CHECK ("confidence" >= 0 AND "confidence" <= 1)
);

-- Add indexes for performance
CREATE INDEX "StagedAuctionAnnouncement_tenderNumber_idx" ON "StagedAuctionAnnouncement"("tenderNumber");
CREATE INDEX "StagedAuctionAnnouncement_status_idx" ON "StagedAuctionAnnouncement"("status");
CREATE INDEX "StagedAuctionAnnouncement_createdAt_idx" ON "StagedAuctionAnnouncement"("createdAt");

-- Add foreign key constraints
ALTER TABLE "StagedAuctionAnnouncement" ADD CONSTRAINT "StagedAuctionAnnouncement_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "StagedAuctionAnnouncement" ADD CONSTRAINT "StagedAuctionAnnouncement_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add audit trigger
CREATE OR REPLACE FUNCTION update_staged_auction_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER "StagedAuctionAnnouncement_updated_at"
  BEFORE UPDATE ON "StagedAuctionAnnouncement"
  FOR EACH ROW EXECUTE FUNCTION update_staged_auction_updated_at();

-- Add comment for documentation
COMMENT ON TABLE "StagedAuctionAnnouncement" IS 'Staging table for parsed BoG auction announcements requiring admin review before creating live auction records';
COMMENT ON COLUMN "StagedAuctionAnnouncement.confidence" IS 'Parser confidence score (0-1) indicating quality of extracted data';
COMMENT ON COLUMN "StagedAuctionAnnouncement.status" IS 'Review workflow status: PENDING_REVIEW (awaiting admin), APPROVED (ready to create auction), REJECTED (discarded)';
