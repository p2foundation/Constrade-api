-- SECURITY INVESTIGATION: hanson.peprah
-- Date: November 11, 2025
-- Issue: Unauthorized access to dashboard

-- 1. CHECK IF USER EXISTS
SELECT 
    id,
    email,
    "firstName",
    "lastName",
    role,
    "accountType",
    status,
    "isEmailVerified",
    "isPhoneVerified",
    "isKycVerified",
    "createdAt",
    "lastLoginAt",
    "failedLoginAttempts",
    "twoFactorEnabled"
FROM "User"
WHERE email = 'hanson.peprah@constantcap.com.gh';

-- 2. CHECK ALL USERS WITH ELEVATED PRIVILEGES
SELECT 
    email,
    "firstName",
    "lastName",
    role,
    status,
    "createdAt",
    "lastLoginAt",
    "isKycVerified"
FROM "User"
WHERE role IN ('ADMIN', 'SUPER_ADMIN', 'DEVELOPER', 'ANALYST')
ORDER BY "createdAt" DESC;

-- 3. CHECK FOR RECENT USER REGISTRATIONS
SELECT 
    email,
    "firstName",
    "lastName",
    role,
    status,
    "createdAt"
FROM "User"
WHERE "createdAt" > NOW() - INTERVAL '7 days'
ORDER BY "createdAt" DESC;

-- 4. CHECK FOR USERS WITH PENDING STATUS BUT ACTIVE SESSIONS
SELECT 
    email,
    role,
    status,
    "refreshToken",
    "lastLoginAt"
FROM "User"
WHERE status != 'ACTIVE' 
AND "refreshToken" IS NOT NULL;

-- 5. CHECK FOR SUSPICIOUS ROLE PATTERNS
SELECT 
    role,
    COUNT(*) as count,
    COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) as active_count,
    COUNT(CASE WHEN "isKycVerified" = false THEN 1 END) as unverified_count
FROM "User"
GROUP BY role
ORDER BY count DESC;

-- 6. CHECK FOR USERS WHO LOGGED IN WITHOUT KYC
SELECT 
    email,
    role,
    status,
    "isKycVerified",
    "lastLoginAt"
FROM "User"
WHERE "lastLoginAt" IS NOT NULL
AND "isKycVerified" = false
ORDER BY "lastLoginAt" DESC;

-- 7. CHECK FOR DUPLICATE EMAILS (CASE SENSITIVITY ISSUE)
SELECT 
    LOWER(email) as normalized_email,
    COUNT(*) as count,
    STRING_AGG(email, ', ') as variations
FROM "User"
GROUP BY LOWER(email)
HAVING COUNT(*) > 1;

-- 8. CHECK FOR USERS WITH ADMIN ROLE BUT NO KYC
SELECT 
    email,
    "firstName",
    "lastName",
    role,
    status,
    "isKycVerified",
    "createdAt"
FROM "User"
WHERE role IN ('ADMIN', 'SUPER_ADMIN', 'DEVELOPER', 'ANALYST')
AND "isKycVerified" = false;

-- 9. CHECK TRANSACTION HISTORY FOR THIS USER (IF EXISTS)
SELECT 
    t.id,
    t.type,
    t.amount,
    t.status,
    t."createdAt",
    u.email
FROM "Transaction" t
JOIN "User" u ON t."userId" = u.id
WHERE u.email = 'hanson.peprah@constantcap.com.gh'
ORDER BY t."createdAt" DESC
LIMIT 20;

-- 10. CHECK PORTFOLIO HOLDINGS (IF EXISTS)
SELECT 
    p.id,
    p."securityId",
    p.quantity,
    p."purchasePrice",
    p.status,
    u.email
FROM "Portfolio" p
JOIN "User" u ON p."userId" = u.id
WHERE u.email = 'hanson.peprah@constantcap.com.gh';

-- REMEDIATION QUERIES (USE ONLY AFTER CONFIRMATION)

-- SUSPEND USER ACCOUNT
-- UPDATE "User" 
-- SET status = 'SUSPENDED', 
--     "refreshToken" = NULL,
--     "updatedAt" = NOW()
-- WHERE email = 'hanson.peprah@constantcap.com.gh';

-- REVOKE ALL ADMIN PRIVILEGES FOR UNVERIFIED USERS
-- UPDATE "User"
-- SET role = 'USER',
--     "updatedAt" = NOW()
-- WHERE role IN ('ADMIN', 'SUPER_ADMIN', 'DEVELOPER', 'ANALYST')
-- AND "isKycVerified" = false;

-- DELETE USER (EXTREME MEASURE - ONLY IF CONFIRMED MALICIOUS)
-- DELETE FROM "User"
-- WHERE email = 'hanson.peprah@constantcap.com.gh';
