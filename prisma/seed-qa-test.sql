-- QA Test Seed Data - Create Future-Dated Auction for Testing
-- This script creates a proper 182-day Treasury Bill auction with future dates

-- Update existing auction to have future dates for QA testing
UPDATE "Auction" 
SET 
  "auctionDate" = '2025-12-01T00:00:00.000Z',
  "settlementDate" = '2025-12-03T00:00:00.000Z',
  "notes" = 'QA Test Auction - 182-Day Treasury Bill with Future Dates',
  "updatedAt" = NOW()
WHERE "id" = 'fa34131c-eae4-43cc-9cb8-ef218b214752';

-- Verify the update
SELECT "id", "auctionDate", "settlementDate", "status", "notes" 
FROM "Auction" 
WHERE "id" = 'fa34131c-eae4-43cc-9cb8-ef218b214752';
