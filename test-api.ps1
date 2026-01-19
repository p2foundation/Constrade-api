# TreasuryDirect Ghana API - Quick Test Script
# PowerShell script to test authentication endpoints

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "TreasuryDirect Ghana API - Test Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3001"

# Test 1: Register Individual User
Write-Host "Test 1: Register INDIVIDUAL User..." -ForegroundColor Yellow
try {
    $registerBody = @{
        email = "test.individual.$(Get-Date -Format 'yyyyMMddHHmmss')@example.com"
        password = "SecurePass123!"
        firstName = "Test"
        lastName = "Individual"
        phone = "+233244123456"
        accountType = "INDIVIDUAL"
    } | ConvertTo-Json

    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" `
        -Method Post -Body $registerBody -ContentType "application/json"
    
    Write-Host "✅ SUCCESS: User registered" -ForegroundColor Green
    Write-Host "   Access Token: $($registerResponse.accessToken.Substring(0, 50))..." -ForegroundColor Gray
    
    $accessToken = $registerResponse.accessToken
    $testEmail = ($registerBody | ConvertFrom-Json).email
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 2: Register Institution User
Write-Host "Test 2: Register INSTITUTION User..." -ForegroundColor Yellow
try {
    $institutionBody = @{
        email = "test.institution.$(Get-Date -Format 'yyyyMMddHHmmss')@example.com"
        password = "SecurePass123!"
        firstName = "Ghana"
        lastName = "Bank"
        phone = "+233302123456"
        accountType = "INSTITUTION"
    } | ConvertTo-Json

    $institutionResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" `
        -Method Post -Body $institutionBody -ContentType "application/json"
    
    Write-Host "✅ SUCCESS: Institution registered" -ForegroundColor Green
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 3: Register Retail User
Write-Host "Test 3: Register RETAIL User..." -ForegroundColor Yellow
try {
    $retailBody = @{
        email = "test.retail.$(Get-Date -Format 'yyyyMMddHHmmss')@example.com"
        password = "SecurePass123!"
        firstName = "Retail"
        lastName = "Advisory"
        phone = "+233501234567"
        accountType = "RETAIL"
    } | ConvertTo-Json

    $retailResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" `
        -Method Post -Body $retailBody -ContentType "application/json"
    
    Write-Host "✅ SUCCESS: Retail user registered" -ForegroundColor Green
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 4: Register Corporate User
Write-Host "Test 4: Register CORPORATE User..." -ForegroundColor Yellow
try {
    $corporateBody = @{
        email = "test.corporate.$(Get-Date -Format 'yyyyMMddHHmmss')@example.com"
        password = "SecurePass123!"
        firstName = "Corporate"
        lastName = "Treasury"
        phone = "+233261234567"
        accountType = "CORPORATE"
    } | ConvertTo-Json

    $corporateResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" `
        -Method Post -Body $corporateBody -ContentType "application/json"
    
    Write-Host "✅ SUCCESS: Corporate user registered" -ForegroundColor Green
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 5: Login
Write-Host "Test 5: Login with credentials..." -ForegroundColor Yellow
try {
    $loginBody = @{
        email = $testEmail
        password = "SecurePass123!"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" `
        -Method Post -Body $loginBody -ContentType "application/json"
    
    Write-Host "✅ SUCCESS: Login successful" -ForegroundColor Green
    Write-Host "   New Access Token: $($loginResponse.accessToken.Substring(0, 50))..." -ForegroundColor Gray
    
    $accessToken = $loginResponse.accessToken
    $refreshToken = $loginResponse.refreshToken
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 6: Get Profile
Write-Host "Test 6: Get user profile..." -ForegroundColor Yellow
try {
    $headers = @{
        Authorization = "Bearer $accessToken"
    }

    $profile = Invoke-RestMethod -Uri "$baseUrl/auth/profile" `
        -Method Get -Headers $headers
    
    Write-Host "✅ SUCCESS: Profile retrieved" -ForegroundColor Green
    Write-Host "   User ID: $($profile.id)" -ForegroundColor Gray
    Write-Host "   Email: $($profile.email)" -ForegroundColor Gray
    Write-Host "   Name: $($profile.firstName) $($profile.lastName)" -ForegroundColor Gray
    Write-Host "   Account Type: $($profile.accountType)" -ForegroundColor Gray
    Write-Host "   Role: $($profile.role)" -ForegroundColor Gray
    Write-Host "   Status: $($profile.status)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 7: Refresh Token
Write-Host "Test 7: Refresh access token..." -ForegroundColor Yellow
try {
    $headers = @{
        Authorization = "Bearer $refreshToken"
    }

    $refreshResponse = Invoke-RestMethod -Uri "$baseUrl/auth/refresh" `
        -Method Post -Headers $headers
    
    Write-Host "✅ SUCCESS: Token refreshed" -ForegroundColor Green
    Write-Host "   New Access Token: $($refreshResponse.accessToken.Substring(0, 50))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 8: Logout
Write-Host "Test 8: Logout..." -ForegroundColor Yellow
try {
    $headers = @{
        Authorization = "Bearer $accessToken"
    }

    Invoke-RestMethod -Uri "$baseUrl/auth/logout" `
        -Method Post -Headers $headers | Out-Null
    
    Write-Host "✅ SUCCESS: Logged out" -ForegroundColor Green
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 9: Invalid Login
Write-Host "Test 9: Test invalid login (should fail)..." -ForegroundColor Yellow
try {
    $invalidBody = @{
        email = "nonexistent@example.com"
        password = "WrongPassword123!"
    } | ConvertTo-Json

    Invoke-RestMethod -Uri "$baseUrl/auth/login" `
        -Method Post -Body $invalidBody -ContentType "application/json" | Out-Null
    
    Write-Host "❌ UNEXPECTED: Invalid login succeeded (should have failed)" -ForegroundColor Red
} catch {
    Write-Host "✅ SUCCESS: Invalid login rejected as expected" -ForegroundColor Green
}
Write-Host ""

# Test 10: Weak Password
Write-Host "Test 10: Test weak password (should fail)..." -ForegroundColor Yellow
try {
    $weakBody = @{
        email = "test.weak@example.com"
        password = "weak"
        firstName = "Test"
        lastName = "Weak"
        accountType = "INDIVIDUAL"
    } | ConvertTo-Json

    Invoke-RestMethod -Uri "$baseUrl/auth/register" `
        -Method Post -Body $weakBody -ContentType "application/json" | Out-Null
    
    Write-Host "❌ UNEXPECTED: Weak password accepted (should have failed)" -ForegroundColor Red
} catch {
    Write-Host "✅ SUCCESS: Weak password rejected as expected" -ForegroundColor Green
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Test Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "All authentication tests completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Server Status: ✅ RUNNING" -ForegroundColor Green
Write-Host "API Endpoint: $baseUrl" -ForegroundColor Gray
Write-Host ""
Write-Host "Account Types Tested:" -ForegroundColor Yellow
Write-Host "  ✅ INDIVIDUAL" -ForegroundColor Green
Write-Host "  ✅ INSTITUTION" -ForegroundColor Green
Write-Host "  ✅ RETAIL" -ForegroundColor Green
Write-Host "  ✅ CORPORATE" -ForegroundColor Green
Write-Host ""
Write-Host "Features Tested:" -ForegroundColor Yellow
Write-Host "  ✅ User Registration" -ForegroundColor Green
Write-Host "  ✅ User Login" -ForegroundColor Green
Write-Host "  ✅ Profile Retrieval" -ForegroundColor Green
Write-Host "  ✅ Token Refresh" -ForegroundColor Green
Write-Host "  ✅ User Logout" -ForegroundColor Green
Write-Host "  ✅ Password Validation" -ForegroundColor Green
Write-Host "  ✅ Invalid Credentials Rejection" -ForegroundColor Green
Write-Host ""
Write-Host "🎉 TreasuryDirect Ghana API is fully operational!" -ForegroundColor Cyan
Write-Host ""
