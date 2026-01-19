-- Migration: Add BoG Compliance Models
-- Description: Adds PD submissions, CSD accounts, settlement instructions, and audit trail enhancements

-- Add CSD Account tracking to User
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "csdAccountNumber" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "csdAccountStatus" TEXT DEFAULT 'PENDING';
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "csdRegistrationDate" TIMESTAMP;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "fundsStatus" TEXT DEFAULT 'NONE'; -- NONE, EARMARKED, SUFFICIENT, INSUFFICIENT
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "earmarkedAmount" DOUBLE PRECISION DEFAULT 0;

-- Create index for CSD account lookups
CREATE INDEX IF NOT EXISTS "User_csdAccountNumber_idx" ON "User"("csdAccountNumber");

-- PD Submission table (omnibus aggregation)
CREATE TABLE IF NOT EXISTS "PdSubmission" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "auctionId" TEXT NOT NULL,
  "pdCode" TEXT NOT NULL,
  "omnibusReference" TEXT NOT NULL UNIQUE,
  "submissionType" TEXT NOT NULL, -- COMPETITIVE, NON_COMPETITIVE, MIXED
  "totalAmount" DOUBLE PRECISION NOT NULL,
  "bidCount" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, SUBMITTED, CONFIRMED, REJECTED
  "submittedAt" TIMESTAMP,
  "confirmedAt" TIMESTAMP,
  "bogRequestId" TEXT,
  "bogResponse" JSONB,
  "signedPayload" TEXT, -- For non-repudiation
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "PdSubmission_auctionId_idx" ON "PdSubmission"("auctionId");
CREATE INDEX IF NOT EXISTS "PdSubmission_omnibusReference_idx" ON "PdSubmission"("omnibusReference");

-- Link Bids to PD Submissions
ALTER TABLE "Bid" ADD COLUMN IF NOT EXISTS "pdSubmissionId" TEXT;
ALTER TABLE "Bid" ADD COLUMN IF NOT EXISTS "csdAccountNumber" TEXT;
ALTER TABLE "Bid" ADD COLUMN IF NOT EXISTS "fundsEarmarked" BOOLEAN DEFAULT FALSE;
ALTER TABLE "Bid" ADD COLUMN IF NOT EXISTS "earmarkReference" TEXT;

CREATE INDEX IF NOT EXISTS "Bid_pdSubmissionId_idx" ON "Bid"("pdSubmissionId");

-- Allotment table (maps PD allocation to individual clients)
CREATE TABLE IF NOT EXISTS "Allotment" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "bidId" TEXT NOT NULL UNIQUE,
  "userId" TEXT NOT NULL,
  "auctionId" TEXT NOT NULL,
  "pdSubmissionId" TEXT NOT NULL,
  "allocatedAmount" DOUBLE PRECISION NOT NULL,
  "clearingYield" DOUBLE PRECISION NOT NULL,
  "settlementDate" TIMESTAMP NOT NULL,
  "csdBatchId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, CONFIRMED, SETTLED
  "notifiedAt" TIMESTAMP,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("bidId") REFERENCES "Bid"("id") ON DELETE CASCADE,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE,
  FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE CASCADE,
  FOREIGN KEY ("pdSubmissionId") REFERENCES "PdSubmission"("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "Allotment_userId_idx" ON "Allotment"("userId");
CREATE INDEX IF NOT EXISTS "Allotment_auctionId_idx" ON "Allotment"("auctionId");
CREATE INDEX IF NOT EXISTS "Allotment_pdSubmissionId_idx" ON "Allotment"("pdSubmissionId");

-- Settlement Instruction table (for CSD/Settlement Bank)
CREATE TABLE IF NOT EXISTS "SettlementInstruction" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "allotmentId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "csdAccountNumber" TEXT NOT NULL,
  "securityCode" TEXT NOT NULL,
  "amount" DOUBLE PRECISION NOT NULL,
  "cashAmount" DOUBLE PRECISION NOT NULL,
  "settlementDate" TIMESTAMP NOT NULL,
  "settlementBankAccount" TEXT,
  "reference" TEXT NOT NULL UNIQUE,
  "status" TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, SENT, CONFIRMED, FAILED
  "csdBatchId" TEXT,
  "sentAt" TIMESTAMP,
  "confirmedAt" TIMESTAMP,
  "failureReason" TEXT,
  "retryCount" INTEGER DEFAULT 0,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("allotmentId") REFERENCES "Allotment"("id") ON DELETE CASCADE,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "SettlementInstruction_userId_idx" ON "SettlementInstruction"("userId");
CREATE INDEX IF NOT EXISTS "SettlementInstruction_csdBatchId_idx" ON "SettlementInstruction"("csdBatchId");
CREATE INDEX IF NOT EXISTS "SettlementInstruction_reference_idx" ON "SettlementInstruction"("reference");
CREATE INDEX IF NOT EXISTS "SettlementInstruction_status_idx" ON "SettlementInstruction"("status");

-- BoG API Log table (enhanced audit trail)
CREATE TABLE IF NOT EXISTS "BogApiLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "operation" TEXT NOT NULL,
  "endpoint" TEXT NOT NULL,
  "method" TEXT NOT NULL,
  "requestPayload" JSONB NOT NULL,
  "responsePayload" JSONB,
  "statusCode" INTEGER,
  "bogRequestId" TEXT,
  "pdCode" TEXT,
  "userId" TEXT,
  "auctionId" TEXT,
  "duration" INTEGER, -- milliseconds
  "success" BOOLEAN DEFAULT FALSE,
  "errorMessage" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "BogApiLog_operation_idx" ON "BogApiLog"("operation");
CREATE INDEX IF NOT EXISTS "BogApiLog_auctionId_idx" ON "BogApiLog"("auctionId");
CREATE INDEX IF NOT EXISTS "BogApiLog_userId_idx" ON "BogApiLog"("userId");
CREATE INDEX IF NOT EXISTS "BogApiLog_createdAt_idx" ON "BogApiLog"("createdAt");

-- Regulatory Report table
CREATE TABLE IF NOT EXISTS "RegulatoryReport" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "reportType" TEXT NOT NULL, -- AUCTION_PARTICIPATION, WEEKLY_POSITION, MONTHLY_COMPLIANCE, TRADE_SUMMARY
  "reportPeriod" TEXT NOT NULL, -- e.g., "2025-11", "2025-W45"
  "reportData" JSONB NOT NULL,
  "generatedBy" TEXT NOT NULL,
  "submittedTo" TEXT, -- BOG, SEC, MoF
  "status" TEXT NOT NULL DEFAULT 'DRAFT', -- DRAFT, SUBMITTED, ACCEPTED, REJECTED
  "submittedAt" TIMESTAMP,
  "fileUrl" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "RegulatoryReport_reportType_idx" ON "RegulatoryReport"("reportType");
CREATE INDEX IF NOT EXISTS "RegulatoryReport_reportPeriod_idx" ON "RegulatoryReport"("reportPeriod");
CREATE INDEX IF NOT EXISTS "RegulatoryReport_status_idx" ON "RegulatoryReport"("status");
