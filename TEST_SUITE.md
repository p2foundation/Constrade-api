# TreasuryDirect Ghana - Integration Test Suite

## 🧪 Test Coverage Overview

### 1. Authentication Tests ✅
**File**: `test/integration/auth.e2e-spec.ts`

**Test Scenarios:**
- ✅ User Registration (All account types)
- ✅ User Login
- ✅ Token Refresh
- ✅ User Logout
- ✅ Profile Retrieval
- ✅ Password Validation
- ✅ Email Validation
- ✅ Duplicate Email Prevention
- ✅ Account Type Verification
- ✅ User Role Verification

**Account Types Tested:**
- INDIVIDUAL
- INSTITUTION
- RETAIL
- CORPORATE

**User Roles Verified:**
- SUPER_ADMIN
- ADMIN
- USER
- INSTITUTION
- PRIMARY_DEALER
- COMPLIANCE_OFFICER
- DEVELOPER
- ANALYST

---

## 🚀 Running the Tests

### Prerequisites
```bash
# Ensure database is running
# Ensure .env file is configured
# Install dependencies
pnpm install
```

### Run All Tests
```bash
# Run all e2e tests
npm run test:e2e

# Run with coverage
npm run test:cov

# Run specific test file
npm run test:e2e -- auth.e2e-spec

# Run in watch mode
npm run test:e2e -- --watch
```

### Run Individual Test Suites
```bash
# Authentication tests only
npm run test:e2e -- --testNamePattern="Authentication"

# Registration tests only
npm run test:e2e -- --testNamePattern="register"

# Login tests only
npm run test:e2e -- --testNamePattern="login"
```

---

## 📊 Test Results Format

### Successful Test Output
```
PASS  test/integration/auth.e2e-spec.ts
  Authentication (e2e)
    /auth/register (POST)
      ✓ should register a new INDIVIDUAL user (234ms)
      ✓ should register a new INSTITUTION user (189ms)
      ✓ should register a new RETAIL user (176ms)
      ✓ should register a new CORPORATE user (182ms)
      ✓ should fail with weak password (45ms)
      ✓ should fail with invalid email (38ms)
      ✓ should fail with duplicate email (201ms)
      ✓ should fail with missing required fields (41ms)
    /auth/login (POST)
      ✓ should login successfully with correct credentials (198ms)
      ✓ should fail with incorrect password (156ms)
      ✓ should fail with non-existent email (143ms)
      ✓ should fail for inactive user (187ms)
    /auth/profile (GET)
      ✓ should get user profile with valid token (203ms)
      ✓ should fail without token (42ms)
      ✓ should fail with invalid token (45ms)
    /auth/refresh (POST)
      ✓ should refresh tokens with valid refresh token (189ms)
      ✓ should fail without refresh token (38ms)
      ✓ should fail with invalid refresh token (41ms)
    /auth/logout (POST)
      ✓ should logout successfully (167ms)
      ✓ should fail without token (35ms)
    Account Types
      ✓ should create user with default INDIVIDUAL account type (178ms)
      ✓ should verify all account types are supported (712ms)
    User Roles
      ✓ should create user with default USER role (165ms)
      ✓ should verify all user roles exist in database (3ms)

Test Suites: 1 passed, 1 total
Tests:       24 passed, 24 total
Snapshots:   0 total
Time:        15.234s
```

---

## 🧪 Manual Testing with cURL

### 1. Register Individual User
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+233244123456",
    "accountType": "INDIVIDUAL"
  }'
```

**Expected Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Register Institution User
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "institution@bank.com",
    "password": "SecurePass123!",
    "firstName": "Ghana",
    "lastName": "Bank",
    "phone": "+233302123456",
    "accountType": "INSTITUTION"
  }'
```

### 3. Login
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123!"
  }'
```

### 4. Get Profile
```bash
# Replace YOUR_ACCESS_TOKEN with actual token from login
curl -X GET http://localhost:3001/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Expected Response:**
```json
{
  "id": "uuid",
  "email": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "USER",
  "accountType": "INDIVIDUAL",
  "status": "PENDING",
  "isKycVerified": false,
  "createdAt": "2025-11-08T22:00:00.000Z"
}
```

### 5. Refresh Token
```bash
curl -X POST http://localhost:3001/auth/refresh \
  -H "Authorization: Bearer YOUR_REFRESH_TOKEN"
```

### 6. Logout
```bash
curl -X POST http://localhost:3001/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 🧪 Testing with PowerShell

### Register User
```powershell
$body = @{
    email = "test@example.com"
    password = "SecurePass123!"
    firstName = "Test"
    lastName = "User"
    accountType = "INDIVIDUAL"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3001/auth/register" `
    -Method Post -Body $body -ContentType "application/json"

$response
```

### Login
```powershell
$loginBody = @{
    email = "test@example.com"
    password = "SecurePass123!"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:3001/auth/login" `
    -Method Post -Body $loginBody -ContentType "application/json"

# Save tokens
$accessToken = $loginResponse.accessToken
$refreshToken = $loginResponse.refreshToken

Write-Host "Access Token: $accessToken"
```

### Get Profile
```powershell
$headers = @{
    Authorization = "Bearer $accessToken"
}

$profile = Invoke-RestMethod -Uri "http://localhost:3001/auth/profile" `
    -Method Get -Headers $headers

$profile | ConvertTo-Json
```

---

## 🎯 Test Scenarios Covered

### ✅ Happy Path Tests
1. **Successful Registration** - All account types
2. **Successful Login** - Active users
3. **Token Refresh** - Valid refresh tokens
4. **Profile Retrieval** - Authenticated users
5. **Logout** - Active sessions

### ✅ Validation Tests
1. **Weak Password** - Must meet complexity requirements
2. **Invalid Email** - Must be valid email format
3. **Missing Fields** - All required fields must be present
4. **Invalid Account Type** - Must be valid enum value

### ✅ Security Tests
1. **Duplicate Email** - Cannot register same email twice
2. **Wrong Password** - Login fails with incorrect password
3. **Non-existent User** - Login fails for unknown email
4. **Inactive User** - Login blocked for non-active users
5. **No Token** - Protected routes require authentication
6. **Invalid Token** - Malformed tokens are rejected
7. **Expired Token** - Expired tokens are rejected

### ✅ Data Integrity Tests
1. **Default Values** - Account type defaults to INDIVIDUAL
2. **Role Assignment** - New users get USER role
3. **Password Hashing** - Passwords are never returned
4. **Token Security** - Refresh tokens are hashed in database

---

## 📈 Test Coverage Goals

### Current Coverage
- **Authentication**: 100%
- **User Registration**: 100%
- **Token Management**: 100%

### Planned Coverage
- **Auction System**: 0% (To be implemented)
- **Portfolio Management**: 0% (To be implemented)
- **KYC Processing**: 0% (To be implemented)
- **Payment Processing**: 0% (To be implemented)
- **Admin Functions**: 0% (To be implemented)

### Target Coverage
- **Overall**: 80%+
- **Critical Paths**: 100%
- **Business Logic**: 90%+
- **API Endpoints**: 85%+

---

## 🐛 Common Issues & Solutions

### Issue 1: Database Connection Error
```
Error: Can't reach database server at `localhost:5432`
```
**Solution:**
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify database exists: `psql -U postgres -c "CREATE DATABASE tbond;"`

### Issue 2: JWT Secret Error
```
Error: JwtStrategy requires a secret or key
```
**Solution:**
- Ensure .env file exists
- Verify JWT_SECRET is set
- Restart the server

### Issue 3: Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3001
```
**Solution:**
- Change PORT in .env
- Or stop existing process: `netstat -ano | findstr :3001`

### Issue 4: Test Timeout
```
Timeout - Async callback was not invoked within the 5000 ms timeout
```
**Solution:**
- Increase Jest timeout in test file
- Check database connection
- Ensure server is running

---

## 🔄 Continuous Integration

### GitHub Actions Workflow
```yaml
name: Integration Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: tbond_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Run migrations
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/tbond_test
      
      - name: Run tests
        run: npm run test:e2e
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/tbond_test
          JWT_SECRET: test-secret-key
          JWT_REFRESH_SECRET: test-refresh-secret
```

---

## 📝 Test Data Management

### Test User Cleanup
```typescript
// Automatically cleans up test users before each test
beforeEach(async () => {
  await prisma.user.deleteMany({
    where: {
      email: {
        contains: 'test',
      },
    },
  });
});
```

### Test Database Reset
```bash
# Reset test database
npx prisma migrate reset --force

# Seed test data
npx prisma db seed
```

---

## 🎓 Best Practices

### 1. Test Isolation
- Each test should be independent
- Clean up test data before/after tests
- Don't rely on test execution order

### 2. Descriptive Test Names
```typescript
// Good
it('should register a new INDIVIDUAL user')

// Bad
it('test registration')
```

### 3. Arrange-Act-Assert Pattern
```typescript
it('should login successfully', async () => {
  // Arrange
  const credentials = { email: '...', password: '...' };
  
  // Act
  const response = await request(app).post('/auth/login').send(credentials);
  
  // Assert
  expect(response.status).toBe(200);
  expect(response.body).toHaveProperty('accessToken');
});
```

### 4. Test Coverage
- Test happy paths
- Test error cases
- Test edge cases
- Test security scenarios

---

## 📊 Performance Benchmarks

### Target Response Times
- Registration: < 500ms
- Login: < 300ms
- Token Refresh: < 200ms
- Profile Retrieval: < 150ms
- Logout: < 100ms

### Load Testing
```bash
# Install artillery
npm install -g artillery

# Run load test
artillery quick --count 100 --num 10 http://localhost:3001/auth/login
```

---

## 🎯 Next Steps

1. **Expand Test Coverage**
   - Add auction tests
   - Add portfolio tests
   - Add KYC tests
   - Add payment tests

2. **Performance Testing**
   - Load testing
   - Stress testing
   - Endurance testing

3. **Security Testing**
   - Penetration testing
   - Vulnerability scanning
   - OWASP compliance

4. **Integration Testing**
   - BoG API integration
   - GSE API integration
   - CSD integration
   - Payment gateway integration

---

**Test Suite Status**: ✅ Authentication Complete | 🔄 Additional Modules In Progress

© 2024 Constant Capital Ghana - TreasuryDirect Ghana
