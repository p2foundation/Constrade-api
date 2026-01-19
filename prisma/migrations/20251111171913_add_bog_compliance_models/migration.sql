/*
  Warnings:

  - A unique constraint covering the columns `[csdAccountNumber]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Bid" ADD COLUMN     "csdAccountNumber" TEXT,
ADD COLUMN     "earmarkReference" TEXT,
ADD COLUMN     "fundsEarmarked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "pdSubmissionId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "csdAccountNumber" TEXT,
ADD COLUMN     "csdAccountStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "csdRegistrationDate" TIMESTAMP(3),
ADD COLUMN     "earmarkedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "fundsStatus" TEXT NOT NULL DEFAULT 'NONE';

-- CreateTable
CREATE TABLE "PdSubmission" (
    "id" TEXT NOT NULL,
    "auctionId" TEXT NOT NULL,
    "pdCode" TEXT NOT NULL,
    "omnibusReference" TEXT NOT NULL,
    "submissionType" TEXT NOT NULL,
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "bidCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "submittedAt" TIMESTAMP(3),
    "confirmedAt" TIMESTAMP(3),
    "bogRequestId" TEXT,
    "bogResponse" JSONB,
    "signedPayload" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PdSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Allotment" (
    "id" TEXT NOT NULL,
    "bidId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "auctionId" TEXT NOT NULL,
    "pdSubmissionId" TEXT NOT NULL,
    "allocatedAmount" DOUBLE PRECISION NOT NULL,
    "clearingYield" DOUBLE PRECISION NOT NULL,
    "settlementDate" TIMESTAMP(3) NOT NULL,
    "csdBatchId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "notifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Allotment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SettlementInstruction" (
    "id" TEXT NOT NULL,
    "allotmentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "csdAccountNumber" TEXT NOT NULL,
    "securityCode" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "cashAmount" DOUBLE PRECISION NOT NULL,
    "settlementDate" TIMESTAMP(3) NOT NULL,
    "settlementBankAccount" TEXT,
    "reference" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "csdBatchId" TEXT,
    "sentAt" TIMESTAMP(3),
    "confirmedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SettlementInstruction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BogApiLog" (
    "id" TEXT NOT NULL,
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
    "duration" INTEGER,
    "success" BOOLEAN NOT NULL DEFAULT false,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BogApiLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegulatoryReport" (
    "id" TEXT NOT NULL,
    "reportType" TEXT NOT NULL,
    "reportPeriod" TEXT NOT NULL,
    "reportData" JSONB NOT NULL,
    "generatedBy" TEXT NOT NULL,
    "submittedTo" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "submittedAt" TIMESTAMP(3),
    "fileUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RegulatoryReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PdSubmission_omnibusReference_key" ON "PdSubmission"("omnibusReference");

-- CreateIndex
CREATE INDEX "PdSubmission_auctionId_idx" ON "PdSubmission"("auctionId");

-- CreateIndex
CREATE INDEX "PdSubmission_omnibusReference_idx" ON "PdSubmission"("omnibusReference");

-- CreateIndex
CREATE UNIQUE INDEX "Allotment_bidId_key" ON "Allotment"("bidId");

-- CreateIndex
CREATE INDEX "Allotment_userId_idx" ON "Allotment"("userId");

-- CreateIndex
CREATE INDEX "Allotment_auctionId_idx" ON "Allotment"("auctionId");

-- CreateIndex
CREATE INDEX "Allotment_pdSubmissionId_idx" ON "Allotment"("pdSubmissionId");

-- CreateIndex
CREATE UNIQUE INDEX "SettlementInstruction_allotmentId_key" ON "SettlementInstruction"("allotmentId");

-- CreateIndex
CREATE UNIQUE INDEX "SettlementInstruction_reference_key" ON "SettlementInstruction"("reference");

-- CreateIndex
CREATE INDEX "SettlementInstruction_userId_idx" ON "SettlementInstruction"("userId");

-- CreateIndex
CREATE INDEX "SettlementInstruction_csdBatchId_idx" ON "SettlementInstruction"("csdBatchId");

-- CreateIndex
CREATE INDEX "SettlementInstruction_reference_idx" ON "SettlementInstruction"("reference");

-- CreateIndex
CREATE INDEX "SettlementInstruction_status_idx" ON "SettlementInstruction"("status");

-- CreateIndex
CREATE INDEX "BogApiLog_operation_idx" ON "BogApiLog"("operation");

-- CreateIndex
CREATE INDEX "BogApiLog_auctionId_idx" ON "BogApiLog"("auctionId");

-- CreateIndex
CREATE INDEX "BogApiLog_userId_idx" ON "BogApiLog"("userId");

-- CreateIndex
CREATE INDEX "BogApiLog_createdAt_idx" ON "BogApiLog"("createdAt");

-- CreateIndex
CREATE INDEX "RegulatoryReport_reportType_idx" ON "RegulatoryReport"("reportType");

-- CreateIndex
CREATE INDEX "RegulatoryReport_reportPeriod_idx" ON "RegulatoryReport"("reportPeriod");

-- CreateIndex
CREATE INDEX "RegulatoryReport_status_idx" ON "RegulatoryReport"("status");

-- CreateIndex
CREATE INDEX "Bid_pdSubmissionId_idx" ON "Bid"("pdSubmissionId");

-- CreateIndex
CREATE UNIQUE INDEX "User_csdAccountNumber_key" ON "User"("csdAccountNumber");

-- CreateIndex
CREATE INDEX "User_csdAccountNumber_idx" ON "User"("csdAccountNumber");

-- AddForeignKey
ALTER TABLE "Bid" ADD CONSTRAINT "Bid_pdSubmissionId_fkey" FOREIGN KEY ("pdSubmissionId") REFERENCES "PdSubmission"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PdSubmission" ADD CONSTRAINT "PdSubmission_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Allotment" ADD CONSTRAINT "Allotment_bidId_fkey" FOREIGN KEY ("bidId") REFERENCES "Bid"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Allotment" ADD CONSTRAINT "Allotment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Allotment" ADD CONSTRAINT "Allotment_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Allotment" ADD CONSTRAINT "Allotment_pdSubmissionId_fkey" FOREIGN KEY ("pdSubmissionId") REFERENCES "PdSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementInstruction" ADD CONSTRAINT "SettlementInstruction_allotmentId_fkey" FOREIGN KEY ("allotmentId") REFERENCES "Allotment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementInstruction" ADD CONSTRAINT "SettlementInstruction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
