# TreasuryDirect Ghana API Documentation

## Overview
This API provides comprehensive functionality for the TreasuryDirect Ghana government securities trading platform, implementing all core requirements from the SRS document.

## Base URL
```
http://localhost:3000/api
```

## Authentication
All endpoints (except login/register) require JWT authentication. Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## API Endpoints

### Authentication (`/auth`)
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh access token
- `GET /auth/me` - Get current user profile

### Securities Management (`/securities`)
- `GET /securities` - Get all securities
- `POST /securities` - Create new security (Admin)
- `GET /securities/stats` - Get market statistics
- `GET /securities/yield-curve` - Get yield curve data
- `GET /securities/treasury-bills` - Get treasury bills
- `GET /securities/treasury-bonds` - Get treasury bonds
- `GET /securities/search?q=<query>` - Search securities
- `GET /securities/:id` - Get security by ID
- `GET /securities/:id/performance` - Get security performance
- `PUT /securities/:id` - Update security (Admin)
- `DELETE /securities/:id` - Deactivate security (Admin)

### Auction Management (`/auctions`)
- `GET /auctions` - Get all auctions
- `POST /auctions` - Create auction (Admin)
- `GET /auctions/upcoming` - Get upcoming auctions
- `GET /auctions/open` - Get open auctions
- `GET /auctions/:id` - Get auction by ID
- `PUT /auctions/:id` - Update auction (Admin)
- `POST /auctions/:id/open` - Open auction for bidding (Admin)
- `POST /auctions/:id/close` - Close auction (Admin)
- `POST /auctions/:id/process-results` - Process auction results (Admin)
- `POST /auctions/bid` - Place bid
- `GET /auctions/my-bids` - Get user's bids
- `DELETE /auctions/bids/:bidId` - Cancel bid

### KYC Management (`/kyc`)
- `POST /kyc/upload` - Upload KYC document
- `GET /kyc/documents` - Get user's KYC documents
- `GET /kyc/document/:id` - Get document by ID
- `POST /kyc/document/:id/reupload` - Re-upload document
- `DELETE /kyc/document/:id` - Delete document
- `GET /kyc/required-documents` - Get required documents list
- `GET /kyc/validate/ghana-card/:cardNumber` - Validate Ghana Card
- `GET /kyc/validate/tin/:tinNumber` - Validate TIN
- `GET /kyc/admin/pending` - Get pending KYC applications (Admin)
- `GET /kyc/admin/statistics` - Get KYC statistics (Admin)
- `PATCH /kyc/admin/document/:id/status` - Update document status (Admin)

### Portfolio Management (`/portfolio`)
- `GET /portfolio` - Get user portfolio
- `GET /portfolio/holdings` - Get user holdings
- `GET /portfolio/holdings/:holdingId` - Get holding by ID
- `GET /portfolio/transactions` - Get user transactions
- `GET /portfolio/performance` - Get portfolio performance
- `GET /portfolio/analytics` - Get portfolio analytics
- `GET /portfolio/export` - Export portfolio statement
- `GET /portfolio/tax-certificate/:year` - Download tax certificate
- `POST /portfolio/check-maturities` - Check upcoming maturities (Admin)

### Payment Processing (`/payments`)
- `POST /payments/initiate` - Initiate payment
- `GET /payments/methods` - Get available payment methods
- `GET /payments/transactions` - Get user transactions
- `GET /payments/transaction/:reference` - Get transaction by reference
- `POST /payments/transaction/:transactionId/refund` - Process refund (Admin)
- `POST /payments/reconcile` - Reconcile payments (Admin)
- `GET /payments/statistics` - Get payment statistics (Admin)
- `POST /payments/webhook/mobile-money` - Mobile money webhook
- `POST /payments/webhook/bank-transfer` - Bank transfer webhook

### Bank Account Management (`/bank-accounts`)
- `POST /bank-accounts` - Add bank account
- `GET /bank-accounts` - Get user bank accounts
- `GET /bank-accounts/supported-banks` - Get supported banks
- `GET /bank-accounts/limits` - Check account limits
- `GET /bank-accounts/validate` - Validate bank account
- `GET /bank-accounts/:accountId` - Get account by ID
- `GET /bank-accounts/:accountId/transactions` - Get account transactions
- `PUT /bank-accounts/:accountId` - Update account
- `PUT /bank-accounts/:accountId/set-default` - Set as default
- `DELETE /bank-accounts/:accountId` - Delete account

### Notifications (`/notifications`)
- `GET /notifications` - Get user notifications
- `GET /notifications/unread-count` - Get unread count
- `POST /notifications/:notificationId/read` - Mark as read
- `POST /notifications/mark-all-read` - Mark all as read
- `DELETE /notifications/:notificationId` - Delete notification
- `POST /notifications/broadcast` - Broadcast notification (Admin)

### Admin Dashboard (`/admin`)
- `GET /admin/dashboard` - Get dashboard overview
- `GET /admin/users` - Get users with pagination
- `GET /admin/users/:userId` - Get user by ID
- `PUT /admin/users/:userId/status` - Update user status
- `PUT /admin/users/:userId/role` - Update user role
- `GET /admin/settings` - Get system settings
- `PUT /admin/settings` - Update system settings
- `GET /admin/audit-logs` - Get audit logs
- `GET /admin/reports/:type` - Generate reports

### Bank of Ghana Integration (`/bog`)
- `POST /bog/auctions/schedule` - Submit auction schedule
- `POST /bog/auctions/:auctionId/bids` - Submit bids to BoG
- `GET /bog/auctions/:auctionId/results` - Get auction results
- `POST /bog/settlement/instructions` - Submit settlement instructions
- `GET /bog/market/data` - Get market data
- `POST /bog/reports/weekly-position` - Submit weekly position statement
- `POST /bog/reports/monthly-compliance` - Submit monthly compliance report
- `POST /bog/csd/sync` - Sync CSD registry
- `POST /bog/investors/validate` - Validate investor with BoG
- `GET /bog/status` - Get BoG integration status
- `POST /bog/test-connection` - Test BoG connection

## Data Models

### User
```typescript
{
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: Date;
  ghanaCardNumber?: string;
  tinNumber?: string;
  bvnNumber?: string;
  address?: string;
  city?: string;
  country: string;
  postalCode?: string;
  role: UserRole;
  status: UserStatus;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isKycVerified: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Security
```typescript
{
  id: string;
  name: string;
  code: string;
  type: SecurityType;
  issueDate: Date;
  maturityDate: Date;
  couponRate?: number;
  faceValue: number;
  minDenomination: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Auction
```typescript
{
  id: string;
  securityId: string;
  auctionDate: Date;
  settlementDate: Date;
  status: AuctionStatus;
  totalBids: number;
  totalAmount: number;
  minBidAmount: number;
  maxBidAmount?: number;
  cutoffYield?: number;
  weightedAvgYield?: number;
  createdAt: Date;
  updatedAt: Date;
}
```

### Bid
```typescript
{
  id: string;
  userId: string;
  auctionId: string;
  type: BidType;
  amount: number;
  yield?: number;
  status: string;
  allocatedAmount?: number;
  allocatedYield?: number;
  isWinning: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Transaction
```typescript
{
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  reference: string;
  status: string;
  description?: string;
  metadata?: Json;
  bankAccountId?: string;
  holdingId?: string;
  auctionId?: string;
  bidId?: string;
  securityId?: string;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

## Error Responses
All endpoints return consistent error responses:
```typescript
{
  statusCode: number;
  message: string;
  error: string;
}
```

## Rate Limiting
- Authentication endpoints: 5 requests per minute
- Trading endpoints: 100 requests per minute
- Other endpoints: 1000 requests per hour

## Security Features
- JWT-based authentication with refresh tokens
- Role-based access control
- Input validation and sanitization
- SQL injection prevention via Prisma ORM
- CORS protection
- Helmet security headers
- Request logging and audit trails

## Environment Variables
Required environment variables:
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
BOG_API_URL=https://api.bog.gov.gh
BOG_API_KEY=your-bog-api-key
PRIMARY_DEALER_CODE=your-dealer-code
```

## Testing
The API includes comprehensive test coverage with:
- Unit tests for all services
- Integration tests for all endpoints
- End-to-end tests for critical user flows
- Security tests for authentication and authorization

## Monitoring
Built-in monitoring features:
- Request/response logging
- Performance metrics
- Error tracking
- Database connection monitoring
- External API integration monitoring
