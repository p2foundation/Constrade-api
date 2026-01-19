/*
  Warnings:

  - You are about to drop the column `averagePrice` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `closePrice` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `gseAckReference` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `highPrice` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `lowPrice` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `openPrice` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `reportData` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `submittedAt` on the `TradeReport` table. All the data in the column will be lost.
  - You are about to drop the column `submittedToGse` on the `TradeReport` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "RepoTerm" AS ENUM ('OVERNIGHT', 'TERM_7_DAYS', 'TERM_14_DAYS', 'TERM_30_DAYS', 'TERM_60_DAYS', 'TERM_90_DAYS', 'CUSTOM');

-- CreateEnum
CREATE TYPE "RepoStatus" AS ENUM ('ACTIVE', 'MATURED', 'TERMINATED', 'DEFAULTED');

-- CreateEnum
CREATE TYPE "BondCouponType" AS ENUM ('FIXED_RATE', 'FLOATING_RATE', 'ZERO_COUPON', 'STEP_UP', 'STEP_DOWN');

-- CreateEnum
CREATE TYPE "BondRating" AS ENUM ('AAA', 'AA_PLUS', 'AA', 'AA_MINUS', 'A_PLUS', 'A', 'A_MINUS', 'BBB_PLUS', 'BBB', 'BBB_MINUS', 'BB_PLUS', 'BB', 'B', 'CCC', 'CC', 'C', 'D');

-- CreateEnum
CREATE TYPE "CorporateBondStatus" AS ENUM ('UPCOMING', 'BOOKBUILDING', 'PRICED', 'ALLOCATED', 'LISTED', 'TRADING', 'MATURED', 'CALLED', 'DEFAULTED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "SecurityType" ADD VALUE 'REPO_AGREEMENT';
ALTER TYPE "SecurityType" ADD VALUE 'CORPORATE_BOND';

-- DropIndex
DROP INDEX "TradeReport_reportDate_idx";

-- DropIndex
DROP INDEX "TradeReport_reportType_idx";

-- DropIndex
DROP INDEX "TradeReport_securityId_idx";

-- DropIndex
DROP INDEX "Transaction_reference_idx";

-- DropIndex
DROP INDEX "Transaction_userId_idx";

-- AlterTable
ALTER TABLE "Security" ADD COLUMN     "creditRating" TEXT,
ADD COLUMN     "haircutPercent" DOUBLE PRECISION,
ADD COLUMN     "issuerName" TEXT,
ADD COLUMN     "repoRate" DOUBLE PRECISION,
ADD COLUMN     "sector" TEXT;

-- AlterTable
ALTER TABLE "TradeReport" DROP COLUMN "averagePrice",
DROP COLUMN "closePrice",
DROP COLUMN "createdAt",
DROP COLUMN "gseAckReference",
DROP COLUMN "highPrice",
DROP COLUMN "lowPrice",
DROP COLUMN "openPrice",
DROP COLUMN "reportData",
DROP COLUMN "submittedAt",
DROP COLUMN "submittedToGse";

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "corporateBondAllocationId" TEXT,
ADD COLUMN     "repoAgreementId" TEXT;

-- CreateTable
CREATE TABLE "RepoAgreement" (
    "id" TEXT NOT NULL,
    "securityId" TEXT NOT NULL,
    "borrowerId" TEXT NOT NULL,
    "lenderId" TEXT NOT NULL,
    "principalAmount" DOUBLE PRECISION NOT NULL,
    "repoRate" DOUBLE PRECISION NOT NULL,
    "haircutPercent" DOUBLE PRECISION NOT NULL,
    "collateralValue" DOUBLE PRECISION NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "maturityDate" TIMESTAMP(3) NOT NULL,
    "terminationDate" TIMESTAMP(3),
    "term" "RepoTerm" NOT NULL,
    "status" "RepoStatus" NOT NULL DEFAULT 'ACTIVE',
    "repoPrice" DOUBLE PRECISION NOT NULL,
    "accruedInterest" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "agreementNumber" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RepoAgreement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RepoCollateral" (
    "id" TEXT NOT NULL,
    "repoAgreementId" TEXT NOT NULL,
    "securityId" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "marketValue" DOUBLE PRECISION NOT NULL,
    "haircutPercent" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RepoCollateral_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CorporateBondIssue" (
    "id" TEXT NOT NULL,
    "securityId" TEXT NOT NULL,
    "issuerId" TEXT NOT NULL,
    "issuerName" TEXT NOT NULL,
    "issuerSector" TEXT NOT NULL,
    "issueSize" DOUBLE PRECISION NOT NULL,
    "issuePrice" DOUBLE PRECISION NOT NULL,
    "couponType" "BondCouponType" NOT NULL,
    "couponRate" DOUBLE PRECISION,
    "frequency" TEXT,
    "moodysRating" "BondRating",
    "spRating" "BondRating",
    "fitchRating" "BondRating",
    "localRating" "BondRating",
    "announcementDate" TIMESTAMP(3) NOT NULL,
    "bookbuildingStart" TIMESTAMP(3),
    "bookbuildingEnd" TIMESTAMP(3),
    "pricingDate" TIMESTAMP(3),
    "allocationDate" TIMESTAMP(3),
    "listingDate" TIMESTAMP(3),
    "status" "CorporateBondStatus" NOT NULL DEFAULT 'UPCOMING',
    "prospectusUrl" TEXT,
    "isinCode" TEXT,
    "listingVenue" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CorporateBondIssue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CorporateBondApplication" (
    "id" TEXT NOT NULL,
    "bondIssueId" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "requestedAmount" DOUBLE PRECISION NOT NULL,
    "bidPrice" DOUBLE PRECISION,
    "yieldToMaturity" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "allocatedAmount" DOUBLE PRECISION,
    "allocationPrice" DOUBLE PRECISION,
    "applicationNumber" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CorporateBondApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CorporateBondAllocation" (
    "id" TEXT NOT NULL,
    "bondIssueId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "allocatedAmount" DOUBLE PRECISION NOT NULL,
    "allocationPrice" DOUBLE PRECISION NOT NULL,
    "totalValue" DOUBLE PRECISION NOT NULL,
    "settlementDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING_SETTLEMENT',
    "allocationNumber" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CorporateBondAllocation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RepoAgreement_agreementNumber_key" ON "RepoAgreement"("agreementNumber");

-- CreateIndex
CREATE INDEX "RepoAgreement_securityId_idx" ON "RepoAgreement"("securityId");

-- CreateIndex
CREATE INDEX "RepoAgreement_borrowerId_idx" ON "RepoAgreement"("borrowerId");

-- CreateIndex
CREATE INDEX "RepoAgreement_lenderId_idx" ON "RepoAgreement"("lenderId");

-- CreateIndex
CREATE INDEX "RepoCollateral_repoAgreementId_idx" ON "RepoCollateral"("repoAgreementId");

-- CreateIndex
CREATE INDEX "RepoCollateral_securityId_idx" ON "RepoCollateral"("securityId");

-- CreateIndex
CREATE UNIQUE INDEX "CorporateBondIssue_isinCode_key" ON "CorporateBondIssue"("isinCode");

-- CreateIndex
CREATE UNIQUE INDEX "CorporateBondApplication_applicationNumber_key" ON "CorporateBondApplication"("applicationNumber");

-- CreateIndex
CREATE INDEX "CorporateBondApplication_bondIssueId_idx" ON "CorporateBondApplication"("bondIssueId");

-- CreateIndex
CREATE INDEX "CorporateBondApplication_applicantId_idx" ON "CorporateBondApplication"("applicantId");

-- CreateIndex
CREATE UNIQUE INDEX "CorporateBondAllocation_applicationId_key" ON "CorporateBondAllocation"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "CorporateBondAllocation_allocationNumber_key" ON "CorporateBondAllocation"("allocationNumber");

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_repoAgreementId_fkey" FOREIGN KEY ("repoAgreementId") REFERENCES "RepoAgreement"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_corporateBondAllocationId_fkey" FOREIGN KEY ("corporateBondAllocationId") REFERENCES "CorporateBondAllocation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepoAgreement" ADD CONSTRAINT "RepoAgreement_securityId_fkey" FOREIGN KEY ("securityId") REFERENCES "Security"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepoAgreement" ADD CONSTRAINT "RepoAgreement_borrowerId_fkey" FOREIGN KEY ("borrowerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepoAgreement" ADD CONSTRAINT "RepoAgreement_lenderId_fkey" FOREIGN KEY ("lenderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepoCollateral" ADD CONSTRAINT "RepoCollateral_repoAgreementId_fkey" FOREIGN KEY ("repoAgreementId") REFERENCES "RepoAgreement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepoCollateral" ADD CONSTRAINT "RepoCollateral_securityId_fkey" FOREIGN KEY ("securityId") REFERENCES "Security"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorporateBondIssue" ADD CONSTRAINT "CorporateBondIssue_securityId_fkey" FOREIGN KEY ("securityId") REFERENCES "Security"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorporateBondIssue" ADD CONSTRAINT "CorporateBondIssue_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorporateBondApplication" ADD CONSTRAINT "CorporateBondApplication_bondIssueId_fkey" FOREIGN KEY ("bondIssueId") REFERENCES "CorporateBondIssue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorporateBondApplication" ADD CONSTRAINT "CorporateBondApplication_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorporateBondAllocation" ADD CONSTRAINT "CorporateBondAllocation_bondIssueId_fkey" FOREIGN KEY ("bondIssueId") REFERENCES "CorporateBondIssue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorporateBondAllocation" ADD CONSTRAINT "CorporateBondAllocation_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "CorporateBondApplication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorporateBondAllocation" ADD CONSTRAINT "CorporateBondAllocation_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
