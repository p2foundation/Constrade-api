/*
  Warnings:

  - A unique constraint covering the columns `[auctionCode]` on the table `Auction` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Auction" ADD COLUMN     "announcementDate" TIMESTAMP(3),
ADD COLUMN     "auctionCode" TEXT,
ADD COLUMN     "biddingCloseDate" TIMESTAMP(3),
ADD COLUMN     "biddingOpenDate" TIMESTAMP(3),
ADD COLUMN     "targetAmount" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "Auction_auctionCode_key" ON "Auction"("auctionCode");
