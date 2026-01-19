-- Update admin user roles
-- Run this SQL script directly in your database if the TypeScript seed doesn't work

-- Update hanson.peprah@constantcap.com.gh to SUPER_ADMIN
UPDATE "User" 
SET role = 'SUPER_ADMIN' 
WHERE email = 'hanson.peprah@constantcap.com.gh';

-- Update support.it@constantcap.com.gh to DEVELOPER
UPDATE "User" 
SET role = 'DEVELOPER' 
WHERE email = 'support.it@constantcap.com.gh';

-- Verify the updates
SELECT 
  email, 
  "firstName", 
  "lastName", 
  role, 
  "accountType",
  status,
  "isKycVerified"
FROM "User" 
WHERE email IN ('hanson.peprah@constantcap.com.gh', 'support.it@constantcap.com.gh');
