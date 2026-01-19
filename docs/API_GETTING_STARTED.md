# Constant Treasury API - Getting Started Guide

## Overview

Constant Treasury API provides comprehensive access to Ghana's government securities trading platform. This guide helps mobile developers integrate with our API quickly and efficiently.

## Base URL

```
Production: https://api.constanttreasury.com/api/v1
Development: http://localhost:3000/api/v1
```

## Authentication

### 1. JWT Bearer Authentication

All API endpoints require JWT authentication (except public market data endpoints).

#### Login Flow

```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "USER"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600
  }
}
```

#### Using Access Token

```bash
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Token Refresh

```bash
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Rate Limiting

### Rate Limits by Endpoint

| Endpoint Category | Requests/Minute | Burst Limit |
|-------------------|-----------------|-------------|
| Authentication    | 10              | 20          |
| Market Data       | 60              | 100         |
| Trading           | 30              | 50          |
| Portfolio         | 45              | 80          |
| Auctions          | 20              | 40          |

### Rate Limit Headers

```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1640995200
```

### Handling Rate Limits

```javascript
// Example: Exponential backoff for rate limits
async function makeRequestWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      
      if (response.status === 429) {
        const retryAfter = parseInt(response.headers.get('Retry-After') || '60');
        await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
        continue;
      }
      
      return response;
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }
}
```

## Common Workflows

### 1. User Registration & First Login

```bash
# 1. Register user
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+233241234567"
}

# 2. Login
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

# 3. Get user profile
GET /api/v1/auth/profile
Authorization: Bearer {access_token}
```

### 2. Browse Available Securities

```bash
# Get all securities
GET /api/v1/securities
Authorization: Bearer {access_token}

# Get market summary
GET /api/v1/securities/stats
Authorization: Bearer {access_token}

# Search securities
GET /api/v1/securities/search?q=Treasury
Authorization: Bearer {access_token}
```

### 3. Participate in Auctions

```bash
# Get open auctions
GET /api/v1/auctions/open
Authorization: Bearer {access_token}

# Place a bid
POST /api/v1/auctions/bid
Authorization: Bearer {access_token}
{
  "auctionId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": 10000,
  "type": "COMPETITIVE",
  "yield": 28.5
}

# Check bid status
GET /api/v1/auctions/my-bids
Authorization: Bearer {access_token}
```

### 4. Portfolio Management

```bash
# Get portfolio summary
GET /api/v1/portfolio
Authorization: Bearer {access_token}

# Get holdings
GET /api/v1/portfolio/holdings
Authorization: Bearer {access_token}

# Get performance
GET /api/v1/portfolio/performance?period=1M
Authorization: Bearer {access_token}

# Export statement
GET /api/v1/portfolio/export?format=PDF
Authorization: Bearer {access_token}
```

### 5. Secondary Market Trading

```bash
# Place buy order
POST /api/v1/trading/orders
Authorization: Bearer {access_token}
{
  "securityId": "123e4567-e89b-12d3-a456-426614174000",
  "type": "BUY",
  "amount": 5000,
  "priceType": "LIMIT",
  "limitPrice": 9950,
  "validity": "DAY"
}

# Get order status
GET /api/v1/trading/orders
Authorization: Bearer {access_token}

# Get executed trades
GET /api/v1/trading/trades
Authorization: Bearer {access_token}
```

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request - Invalid bid data",
  "error": "ValidationError",
  "details": {
    "field": "amount",
    "message": "Amount must be at least 1000 GHS",
    "value": 500
  },
  "timestamp": "2025-11-26T17:00:00.000Z",
  "path": "/api/v1/auctions/bid"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized - Authentication required",
  "error": "UnauthorizedError",
  "authError": "JWT token is expired or invalid",
  "suggestedAction": "Please log in again to continue",
  "timestamp": "2025-11-26T17:00:00.000Z",
  "path": "/api/v1/portfolio"
}
```

#### 429 Rate Limited
```json
{
  "statusCode": 429,
  "message": "Too Many Requests",
  "error": "RateLimitError",
  "rateLimitError": "Too many requests from this IP",
  "resetTime": "2025-11-26T17:01:00.000Z",
  "retryAfter": 45,
  "timestamp": "2025-11-26T17:00:00.000Z",
  "path": "/api/v1/securities"
}
```

## Pagination

### Standard Pagination Format

```json
{
  "items": [...],
  "total": 150,
  "page": 1,
  "limit": 20,
  "totalPages": 8,
  "hasNext": true,
  "hasPrevious": false,
  "timestamp": "2025-11-26T17:00:00.000Z"
}
```

### Pagination Parameters

| Parameter | Default | Max | Description |
|-----------|---------|-----|-------------|
| page      | 1       | -   | Page number |
| limit     | 20      | 100 | Items per page |

## Real-time Updates (WebSocket)

### WebSocket Connection

```javascript
const ws = new WebSocket('wss://api.constanttreasury.com/ws');

// Authenticate
ws.send(JSON.stringify({
  type: 'auth',
  token: 'your_jwt_token'
}));

// Subscribe to updates
ws.send(JSON.stringify({
  type: 'subscribe',
  channels: ['auctions', 'portfolio', 'market_data']
}));
```

### WebSocket Events

#### Auction Status Updates
```json
{
  "type": "auction_update",
  "data": {
    "auctionId": "123e4567-e89b-12d3-a456-426614174000",
    "status": "OPEN",
    "timeRemaining": 3600
  }
}
```

#### Portfolio Value Updates
```json
{
  "type": "portfolio_update",
  "data": {
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "totalValue": 250000,
    "change": 1250,
    "changePercent": 0.5
  }
}
```

## Offline Support & Caching

### Cacheable Endpoints

| Endpoint | Cache Duration | Stale Data Tolerance |
|----------|----------------|---------------------|
| /securities | 5 minutes | 15 minutes |
| /securities/stats | 1 minute | 5 minutes |
| /auctions/upcoming | 10 minutes | 30 minutes |

### Cache Headers

```http
Cache-Control: public, max-age=300
ETag: "abc123def456"
Last-Modified: Wed, 26 Nov 2025 17:00:00 GMT
```

## SDK Examples

### JavaScript/TypeScript

```typescript
class ConstantTreasuryAPI {
  constructor(private baseURL: string, private token: string) {}

  async login(email: string, password: string) {
    const response = await fetch(`${this.baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return response.json();
  }

  async getSecurities() {
    const response = await fetch(`${this.baseURL}/securities`, {
      headers: { 'Authorization': `Bearer ${this.token}` }
    });
    return response.json();
  }

  async placeBid(auctionId: string, amount: number, yield: number) {
    const response = await fetch(`${this.baseURL}/auctions/bid`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ auctionId, amount, type: 'COMPETITIVE', yield })
    });
    return response.json();
  }
}
```

## Testing

### Test Environment

Use the development server for testing:
```
Base URL: http://localhost:3000/api/v1
```

### Test Credentials

```json
{
  "email": "test@example.com",
  "password": "TestPassword123!"
}
```

## Support

- **API Documentation**: https://api.constanttreasury.com/api/docs
- **Support Email**: api-support@constantcap.com.gh
- **Status Page**: https://status.constanttreasury.com

## Changelog

### v2.0.0 (2025-11-26)
- Added comprehensive Swagger documentation
- Implemented JWT Bearer authentication
- Added rate limiting
- Enhanced error responses
- Added WebSocket support for real-time updates

---

© 2025 Constant Capital Ghana. All rights reserved.
