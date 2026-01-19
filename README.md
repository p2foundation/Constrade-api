# TreasuryDirect Ghana API

## Overview
TreasuryDirect Ghana is a comprehensive government securities trading platform that enables Ghanaian citizens and institutions to invest in Treasury Bills and Bonds. This API implements all core functionality required by the Software Requirements Specification (SRS).

## Features Implemented

### ✅ Core Trading Functionality
- **Auction Management**: Complete auction lifecycle with bid processing
- **Securities Management**: Treasury Bills and Bonds with yield curve data
- **Portfolio Management**: Holdings tracking, performance analytics, and reporting
- **Payment Processing**: Mobile Money and Bank Transfer integration
- **KYC Verification**: Document upload and compliance workflow

### ✅ Admin & Compliance
- **Admin Dashboard**: User management, system settings, and reporting
- **Bank of Ghana Integration**: Regulatory reporting and CSD synchronization
- **Audit Logging**: Comprehensive activity tracking
- **Role-Based Access Control**: Multi-level permissions

### ✅ Security Features
- **JWT Authentication**: Secure token-based authentication
- **Multi-Factor Authentication**: 2FA support (framework ready)
- **Data Encryption**: Sensitive data protection
- **Input Validation**: Comprehensive request validation

## Technology Stack

### Backend
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with refresh tokens
- **Validation**: class-validator and class-transformer
- **Security**: Helmet, CORS, bcrypt
- **Logging**: Winston Logger

### Database Schema
- **Users**: Complete user management with KYC status
- **Securities**: Treasury Bills and Bonds with metadata
- **Auctions**: Full auction lifecycle management
- **Bids**: Competitive and non-competitive bidding
- **Transactions**: Payment and settlement tracking
- **Holdings**: Portfolio management
- **Notifications**: In-app and external notifications
- **Audit Logs**: Comprehensive activity tracking

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (for caching and sessions)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd constanT-bond/api
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Set up the database**
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed database with sample data
npx prisma db seed
```

5. **Start the application**
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/treasury_direct"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Bank of Ghana Integration
BOG_API_URL="https://api.bog.gov.gh"
BOG_API_KEY="your-bog-api-key"
PRIMARY_DEALER_CODE="YOUR_DEALER_CODE"

# Payment Gateways
HUBTEL_API_KEY="your-hubtel-key"
PAYSTACK_SECRET_KEY="your-paystack-key"

# Application
PORT=3000
NODE_ENV="development"
BASE_URL="http://localhost:3000"
```

## API Usage

### Authentication
All API endpoints (except login/register) require authentication:

```typescript
// Login
POST /auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

// Response
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Sample API Calls

#### Create Auction (Admin)
```typescript
POST /auctions
{
  "securityId": "security-uuid",
  "auctionDate": "2024-01-15T09:00:00Z",
  "settlementDate": "2024-01-17T09:00:00Z",
  "minBidAmount": 100,
  "maxBidAmount": 5000000
}
```

#### Place Bid
```typescript
POST /auctions/bid
{
  "auctionId": "auction-uuid",
  "type": "COMPETITIVE",
  "amount": 10000,
  "yield": 24.5
}
```

#### Get Portfolio
```typescript
GET /portfolio
// Returns complete portfolio with holdings, performance, and analytics
```

## Testing

### Run Tests
```bash
# Unit tests
npm run test

# Integration tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## API Documentation

Complete API documentation is available at:
- **Swagger UI**: `http://localhost:3000/api/docs`
- **OpenAPI Spec**: `http://localhost:3000/api/docs-json`
- **Detailed Docs**: See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## Security Features

### Implemented
- Password hashing with bcrypt
- JWT token security with refresh mechanism
- Input validation and sanitization
- SQL injection prevention via Prisma ORM
- XSS protection
- CSRF protection
- Rate limiting
- Comprehensive audit logging

### Best Practices
- Use HTTPS in production
- Regular security audits
- Keep dependencies updated
- Monitor for suspicious activity

## Support

### Technical Support
- Email: support@constantcap.com.gh
- Documentation: [API Documentation](./API_DOCUMENTATION.md)

### Business Support
- Constant Capital Ghana
- Website: constantcap.com.gh

## License

© 2024 Constant Capital Ghana. All rights reserved.

---

**TreasuryDirect Ghana - The Premier Platform For Secure & Real-Time Trading Growth**
