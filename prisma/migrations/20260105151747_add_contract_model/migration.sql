/*
  Warnings:

  - A unique constraint covering the columns `[contractId]` on the table `Allotment` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[buyerContractId]` on the table `Trade` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[sellerContractId]` on the table `Trade` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Allotment" ADD COLUMN     "contractGeneratedAt" TIMESTAMP(3),
ADD COLUMN     "contractId" TEXT;

-- AlterTable
ALTER TABLE "Trade" ADD COLUMN     "buyerContractGeneratedAt" TIMESTAMP(3),
ADD COLUMN     "buyerContractId" TEXT,
ADD COLUMN     "sellerContractGeneratedAt" TIMESTAMP(3),
ADD COLUMN     "sellerContractId" TEXT;

-- CreateTable
CREATE TABLE "Contract" (
    "id" TEXT NOT NULL,
    "contractNumber" TEXT NOT NULL,
    "contractType" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "contractData" JSONB NOT NULL,
    "pdfUrl" TEXT,
    "pdfGenerated" BOOLEAN NOT NULL DEFAULT false,
    "emailSent" BOOLEAN NOT NULL DEFAULT false,
    "emailSentAt" TIMESTAMP(3),
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contract_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Contract_contractNumber_key" ON "Contract"("contractNumber");

-- CreateIndex
CREATE INDEX "Contract_userId_idx" ON "Contract"("userId");

-- CreateIndex
CREATE INDEX "Contract_contractType_idx" ON "Contract"("contractType");

-- CreateIndex
CREATE INDEX "Contract_entityType_idx" ON "Contract"("entityType");

-- CreateIndex
CREATE INDEX "Contract_entityId_idx" ON "Contract"("entityId");

-- CreateIndex
CREATE INDEX "Contract_contractNumber_idx" ON "Contract"("contractNumber");

-- CreateIndex
CREATE INDEX "Contract_generatedAt_idx" ON "Contract"("generatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Allotment_contractId_key" ON "Allotment"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "Trade_buyerContractId_key" ON "Trade"("buyerContractId");

-- CreateIndex
CREATE UNIQUE INDEX "Trade_sellerContractId_key" ON "Trade"("sellerContractId");

-- AddForeignKey
ALTER TABLE "Allotment" ADD CONSTRAINT "Allotment_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trade" ADD CONSTRAINT "Trade_buyerContractId_fkey" FOREIGN KEY ("buyerContractId") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trade" ADD CONSTRAINT "Trade_sellerContractId_fkey" FOREIGN KEY ("sellerContractId") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
