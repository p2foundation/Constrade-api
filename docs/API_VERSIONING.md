# Constant Treasury API - Versioning Strategy

## Current Version

**API Version**: v2.0.0 (November 2025)

## Versioning Policy

### Semantic Versioning

We follow semantic versioning: `MAJOR.MINOR.PATCH`

- **MAJOR**: Breaking changes that require client updates
- **MINOR**: New features, backward-compatible changes
- **PATCH**: Bug fixes, documentation updates

### URL Versioning

All API endpoints include the version in the URL:
```
https://api.constanttreasury.com/api/v1/auth/login
https://api.constanttreasury.com/api/v2/auth/login
```

## Version Support

### Supported Versions

| Version | Status | Support End | Breaking Changes |
|---------|--------|-------------|------------------|
| v2.0.0 | Current | TBA | No |
| v1.0.0 | Deprecated | 2026-03-31 | Yes |

### Deprecation Policy

- **Notice Period**: 6 months minimum deprecation notice
- **Support Period**: Deprecated versions supported for 6 months after deprecation
- **Breaking Changes**: Only in major version updates
- **Communication**: Deprecation notices sent via email and API headers

## Migration Guide: v1.0.0 → v2.0.0

### Breaking Changes

#### 1. Authentication Headers
```diff
- Authorization: Token {api_key}
+ Authorization: Bearer {jwt_token}
```

#### 2. Response Format
```diff
- {
-   "success": true,
-   "data": {...}
- }
+ {
-   "statusCode": 200,
-   "message": "Success",
-   "data": {...},
-   "timestamp": "2025-11-26T17:00:00.000Z"
- }
```

#### 3. Error Response Format
```diff
- {
-   "error": "Validation failed",
-   "details": {...}
- }
+ {
-   "statusCode": 400,
-   "message": "Bad Request - Invalid input data",
-   "error": "ValidationError",
-   "details": {...},
-   "timestamp": "2025-11-26T17:00:00.000Z",
-   "path": "/api/v2/auth/login"
- }
```

#### 4. Endpoint Changes
```diff
- GET /api/v1/user/profile
+ GET /api/v2/auth/profile

- POST /api/v1/auctions/bid
+ POST /api/v2/auctions/bid (new request format)

- GET /api/v1/portfolio
+ GET /api/v2/portfolio (enhanced response format)
```

### Migration Steps

#### 1. Update Authentication
```javascript
// Old v1.0.0
const headers = {
  'Authorization': `Token ${apiKey}`
};

// New v2.0.0
const headers = {
  'Authorization': `Bearer ${jwtToken}`
};
```

#### 2. Handle New Response Format
```javascript
// Old v1.0.0
const response = await fetch('/api/v1/portfolio');
const data = await response.json();
if (data.success) {
  console.log(data.data);
}

// New v2.0.0
const response = await fetch('/api/v2/portfolio');
const data = await response.json();
if (response.ok) {
  console.log(data.data);
} else {
  console.error(data.message);
}
```

#### 3. Update Error Handling
```javascript
// New v2.0.0 error handling
if (response.status === 400) {
  const error = await response.json();
  if (error.error === 'ValidationError') {
    // Handle validation errors
    error.details.forEach(detail => {
      console.error(`${detail.field}: ${detail.message}`);
    });
  }
}
```

## Current Limitations

### Query Parameter Filtering

**Status**: Partially Implemented

The following query parameters are documented in Swagger DTOs but not yet fully implemented in backend services:

#### Auctions Module
- `securityType`, `status`, `page`, `limit` filters in `GET /auctions`
- `auctionId`, `status`, `type`, `page`, `limit` filters in `GET /auctions/my-bids`

#### Portfolio Module
- `securityType`, `maturityStatus`, `minAmount`, `maxAmount`, `sortBy`, `sortOrder`, `page`, `limit` filters in `GET /portfolio/holdings`
- `type`, `status`, `startDate`, `endDate`, `minAmount`, `maxAmount`, `sortBy`, `sortOrder`, `page`, `limit` filters in `GET /portfolio/transactions`
- `period`, `includeDailyData` parameters in `GET /portfolio/performance`

#### Securities Module
- `type`, `isActive`, `isTradable`, `minMaturityDays`, `maxMaturityDays`, `sortBy`, `sortOrder`, `page`, `limit` filters in `GET /securities`

#### Trading Module
- `securityId`, `type`, `status`, `startDate`, `endDate`, `sortBy`, `sortOrder`, `page`, `limit` filters in `GET /trading/orders`
- `securityId`, `type`, `startDate`, `endDate`, `sortBy`, `sortOrder`, `page`, `limit` filters in `GET /trading/trades`

**Current Behavior**: These endpoints return all available data without filtering.

**Timeline**: Full filtering implementation planned for v2.1.0 (Q1 2026)

**Workaround**: Client-side filtering can be implemented using the full dataset returned by these endpoints.

### WebSocket Real-time Updates

**Status**: Documentation Only

WebSocket endpoints for real-time updates are documented but not yet implemented:

- Auction status changes
- Portfolio value updates
- Market data updates

**Timeline**: WebSocket implementation planned for v2.2.0 (Q2 2026)

**Workaround**: Use polling with appropriate intervals based on data freshness requirements.

## Upcoming Features

### v2.1.0 (Q1 2026)
- Full query parameter filtering implementation
- Enhanced pagination with cursor-based navigation
- Bulk operations support
- Advanced search capabilities

### v2.2.0 (Q2 2026)
- WebSocket real-time updates
- Push notification support
- Offline sync capabilities
- Enhanced caching strategies

### v2.3.0 (Q3 2026)
- GraphQL endpoint support
- Advanced analytics endpoints
- Machine learning insights
- Automated investment recommendations

## Backward Compatibility

### Guaranteed Compatibility

- **Authentication**: JWT token format will remain stable
- **Core Endpoints**: Essential endpoints (auth, portfolio, auctions) will maintain backward compatibility
- **Response Formats**: New fields may be added, but existing fields will not be removed or changed
- **HTTP Status Codes**: Standard status codes will remain consistent

### Breaking Changes Notice

Breaking changes will only occur in major version updates and will include:

- 6-month deprecation notice period
- Migration guides and tools
- Email notifications to registered developers
- In-app notifications for active users
- API header warnings for deprecated endpoints

```http
Warning: 299 - "Endpoint /api/v1/auth/login is deprecated. Use /api/v2/auth/login instead. Support ends: 2026-03-31"
```

## Developer Resources

### Migration Tools

- **API Diff Tool**: Compare v1.0.0 and v2.0.0 endpoints
- **Request Converter**: Transform v1 requests to v2 format
- **Response Mapper**: Map v1 responses to v2 format
- **Testing Suite**: Validate migration compatibility

### Support Channels

- **Migration Support**: migration-support@constantcap.com.gh
- **Developer Forum**: https://developers.constanttreasury.com
- **Office Hours**: Weekly migration support sessions
- **Documentation**: Comprehensive migration guides and examples

---

© 2025 Constant Capital Ghana. All rights reserved.
