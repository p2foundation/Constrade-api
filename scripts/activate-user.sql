-- Manual SQL script to activate user
-- Run this directly in your database if the TypeScript script doesn't work

-- Update user status to ACTIVE
UPDATE "User" 
SET status = 'ACTIVE', 
    "updatedAt" = CURRENT_TIMESTAMP
WHERE email = 'support.it@constantcap.com.gh';

-- Verify the update
SELECT email, status, "createdAt", "updatedAt" 
FROM "User" 
WHERE email = 'support.it@constantcap.com.gh';

-- If you want to see all pending users
SELECT email, status, "createdAt" 
FROM "User" 
WHERE status = 'PENDING';
