# TreasuryDirect Ghana - OpenAPI Specification Guide

## 📚 Overview

The TreasuryDirect Ghana API follows OpenAPI 3.0.3 specification and is designed to align with:
- **Bank of Ghana (BoG)** - Primary market treasury auctions
- **Ghana Stock Exchange (GSE)** - Secondary market trading
- **Central Securities Depository (CSD)** - Settlement and clearing

---

## 📁 OpenAPI Files

### 1. `openapi-spec.yaml` - Core API
**Contains:**
- Authentication endpoints
- Primary Dealer management
- Auction system (BoG primary market)
- Bidding (competitive & non-competitive)
- Settlement (CSD integration)
- Core schemas and security definitions

### 2. `openapi-extended.yaml` - Extended Features
**Contains:**
- Securities management
- Portfolio tracking
- KYC verification
- Payment processing
- Regulatory reporting
- Back office AI analytics

---

## 🚀 Using the OpenAPI Specification

### Option 1: Swagger UI (Recommended)
```bash
# Install Swagger UI
npm install -g swagger-ui-watcher

# Serve the spec
swagger-ui-watcher openapi-spec.yaml
```

Access at: http://localhost:3000

### Option 2: Integrate with NestJS
```typescript
// src/main.ts
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as fs from 'fs';
import * as yaml from 'js-yaml';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Load OpenAPI spec
  const openApiSpec = yaml.load(
    fs.readFileSync('./openapi-spec.yaml', 'utf8')
  );
  
  SwaggerModule.setup('api/docs', app, openApiSpec);
  
  await app.listen(3001);
}
```

### Option 3: Postman Collection
1. Import `openapi-spec.yaml` into Postman
2. Postman will auto-generate collection
3. Set environment variables for tokens

---

## 🔐 Authentication Flow

### 1. Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "accountType": "INDIVIDUAL"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Use Access Token
```http
GET /api/v1/portfolio
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Refresh Token
```http
POST /auth/refresh
Authorization: Bearer <refresh_token>
```

---

## 🏦 BoG Primary Market Flow

### Complete Auction Lifecycle

#### 1. BoG Creates Auction
```http
POST /api/v1/auctions
Authorization: Bearer <bog_admin_token>
Content-Type: application/json

{
  "instrumentId": "uuid",
  "targetAmount": 500000000,
  "minBidAmount": 100000,
  "biddingOpenDate": "2025-11-10T09:00:00Z",
  "biddingCloseDate": "2025-11-10T15:00:00Z",
  "settlementDate": "2025-11-12"
}
```

#### 2. Primary Dealer Submits Competitive Bid
```http
POST /api/v1/auctions/{auctionId}/bids
Authorization: Bearer <pd_token>
Content-Type: application/json

{
  "bidType": "COMPETITIVE",
  "amount": 10000000,
  "yield": 24.50,
  "clientRef": "CLIENT-001"
}
```

#### 3. Retail Investor Submits Non-Competitive Bid
```http
POST /api/v1/auctions/{auctionId}/bids
Authorization: Bearer <user_token>
Content-Type: application/json

{
  "bidType": "NON_COMPETITIVE",
  "amount": 50000
}
```

#### 4. BoG Closes Auction & Allocates
```http
POST /api/v1/auctions/{auctionId}/allocate
Authorization: Bearer <bog_admin_token>
```

**Response:**
```json
{
  "auctionId": "uuid",
  "clearingYield": 24.50,
  "amountAllocated": 480000000,
  "coverRatio": 1.85,
  "allocations": [
    {
      "participantId": "PD-ABSA-001",
      "allocatedAmount": 450000000,
      "allocatedYield": 24.50
    },
    {
      "participantId": "USER-001",
      "allocatedAmount": 30000000,
      "allocatedYield": 24.50
    }
  ]
}
```

#### 5. Get Auction Results
```http
GET /api/v1/auctions/{auctionId}/results
Authorization: Bearer <any_token>
```

---

## 🏛️ CSD Settlement Flow

### Settlement Lifecycle (T+2)

#### 1. Create Settlement Instruction
```http
POST /api/v1/settlements/instructions
Authorization: Bearer <system_token>
Content-Type: application/json

{
  "instrumentId": "uuid",
  "participantId": "PD-ABSA-001",
  "securityAmount": 10000000,
  "cashAmount": 9850000,
  "settlementDate": "2025-11-12"
}
```

#### 2. Generate CSD Batch File (by 4:20pm)
```http
POST /api/v1/settlements/batch/generate
Authorization: Bearer <system_token>
Content-Type: application/json

{
  "settlementDate": "2025-11-12"
}
```

**Response:**
```json
{
  "batchId": "CSD-20251112-001",
  "fileUrl": "https://sftp.csd.gh/batch/CSD-20251112-001.csv",
  "recordCount": 125,
  "totalValue": 480000000
}
```

#### 3. Query Settlement Status
```http
GET /api/v1/settlements/{settlementId}/status
Authorization: Bearer <pd_token>
```

**Response:**
```json
{
  "settlementId": "uuid",
  "status": "SETTLED",
  "csdStatus": "CONFIRMED",
  "bankStatus": "PAID",
  "lastUpdated": "2025-11-12T16:30:00Z"
}
```

---

## 📊 Portfolio Management

### Get Complete Portfolio
```http
GET /api/v1/portfolio
Authorization: Bearer <user_token>
```

**Response:**
```json
{
  "totalValue": 1250000,
  "totalCost": 1200000,
  "unrealizedPnL": 50000,
  "returnYTD": 4.17,
  "holdings": [
    {
      "securityId": "uuid",
      "isin": "GH0000000001",
      "quantity": 1000000,
      "averageCost": 98.50,
      "currentValue": 1000000,
      "unrealizedPnL": 15000,
      "maturityDate": "2026-02-10"
    }
  ]
}
```

### Get Performance Metrics
```http
GET /api/v1/portfolio/performance?period=1Y
Authorization: Bearer <user_token>
```

---

## 🤖 Back Office AI Analytics

### Market Intelligence
```http
GET /api/v1/backoffice/analytics/market-intelligence
Authorization: Bearer <analyst_token>
```

**Response:**
```json
{
  "sentiment": "BULLISH",
  "yieldForecast": {
    "nextWeek": 24.75,
    "nextMonth": 25.00,
    "confidence": 0.85
  },
  "liquidityScore": 78,
  "insights": [
    "Strong demand expected for 91-day T-Bills",
    "BoG policy rate likely to remain stable",
    "Institutional appetite increasing"
  ]
}
```

### Portfolio Optimization
```http
POST /api/v1/backoffice/portfolios/{clientId}/optimize
Authorization: Bearer <advisor_token>
```

**Response:**
```json
{
  "currentAllocation": {
    "tbills": 60,
    "bonds": 30,
    "cash": 10
  },
  "recommendedAllocation": {
    "tbills": 50,
    "bonds": 40,
    "cash": 10
  },
  "expectedReturn": 24.8,
  "expectedRisk": 3.2,
  "actions": [
    {
      "action": "REDUCE",
      "securityId": "TB-91D",
      "amount": 100000
    },
    {
      "action": "INCREASE",
      "securityId": "BOND-5Y",
      "amount": 100000
    }
  ]
}
```

### Sales Opportunities
```http
GET /api/v1/backoffice/sales/opportunities?priority=HIGH
Authorization: Bearer <sales_token>
```

**Response:**
```json
[
  {
    "id": "uuid",
    "clientId": "CLIENT-001",
    "opportunityType": "UPSELL",
    "estimatedValue": 500000,
    "probability": 75,
    "priority": "HIGH",
    "nextBestAction": "Call client about maturing T-Bill reinvestment"
  }
]
```

---

## 📋 Regulatory Reporting

### Generate BoG Daily Position Report
```http
POST /api/v1/reports/generate
Authorization: Bearer <compliance_token>
Content-Type: application/json

{
  "reportType": "BOG_DAILY_POSITION",
  "dateFrom": "2025-11-08",
  "dateTo": "2025-11-08",
  "format": "PDF"
}
```

### Download Report
```http
GET /api/v1/reports/{reportId}
Authorization: Bearer <compliance_token>
```

---

## 🔒 Security & Authorization

### User Roles & Permissions

| Role | Permissions |
|------|-------------|
| **SUPER_ADMIN** | Full system access |
| **ADMIN** | Administrative functions |
| **USER** | Standard trading, portfolio view |
| **INSTITUTION** | Institutional trading |
| **PRIMARY_DEALER** | BoG auction access, wholesale trading |
| **COMPLIANCE_OFFICER** | Regulatory reporting, KYC review |
| **DEVELOPER** | API testing, system integration |
| **ANALYST** | Back office analytics, reporting |

### Account Types

| Type | Description |
|------|-------------|
| **INDIVIDUAL** | Retail investors |
| **INSTITUTION** | Banks, pension funds, insurance |
| **RETAIL** | Financial advisory firms |
| **CORPORATE** | Corporate treasury teams |

---

## 🧪 Testing the API

### Using cURL
```bash
# Set variables
export API_URL="http://localhost:3001"
export TOKEN="your_access_token"

# Register
curl -X POST $API_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecurePass123!","firstName":"Test","lastName":"User","accountType":"INDIVIDUAL"}'

# Login
curl -X POST $API_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecurePass123!"}'

# Get Portfolio
curl -X GET $API_URL/api/v1/portfolio \
  -H "Authorization: Bearer $TOKEN"
```

### Using Postman
1. Import `openapi-spec.yaml`
2. Set environment variable `baseUrl` = `http://localhost:3001`
3. Set environment variable `accessToken` = `<your_token>`
4. Use `{{baseUrl}}` and `{{accessToken}}` in requests

### Using REST Client (VS Code)
See `test-auth.http` file for examples

---

## 📊 Response Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

---

## 🔄 Rate Limiting

| Endpoint Type | Limit |
|---------------|-------|
| Authentication | 10 requests/minute |
| Trading | 100 requests/minute |
| Portfolio | 60 requests/minute |
| Reports | 10 requests/minute |
| Back Office | 30 requests/minute |

---

## 📈 Pagination

List endpoints support pagination:
```http
GET /api/v1/auctions?page=1&limit=20
```

**Response:**
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

## 🌐 Environments

### Development
- **URL**: `http://localhost:3001`
- **Database**: Local PostgreSQL
- **Features**: Full logging, debug mode

### Staging
- **URL**: `https://staging-api.treasurydirect.gh`
- **Database**: Staging PostgreSQL
- **Features**: Production-like, test data

### Production
- **URL**: `https://api.treasurydirect.gh`
- **Database**: Production PostgreSQL (Supabase)
- **Features**: High availability, monitoring

---

## 📞 Support

### Documentation
- OpenAPI Spec: `openapi-spec.yaml`
- Extended Spec: `openapi-extended.yaml`
- API Guide: This document

### Contact
- **Email**: api-support@constantcap.com.gh
- **Website**: https://constantcap.com.gh
- **Developer Portal**: https://developers.treasurydirect.gh

---

## 🎯 Next Steps

1. ✅ Review OpenAPI specification
2. ✅ Test endpoints with Swagger UI
3. ✅ Integrate with your application
4. 📋 Implement remaining endpoints
5. 📋 Deploy to staging
6. 📋 Production launch

---

**TreasuryDirect Ghana** - Making History in Ghana's Financial Markets 🇬🇭

© 2024 Constant Capital Ghana. All rights reserved.
