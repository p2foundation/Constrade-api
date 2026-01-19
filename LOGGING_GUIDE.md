# Logging System Guide

## Overview

The Constant Treasury API implements a comprehensive, production-ready logging system using **Winston** with structured logging, correlation IDs, and automatic redaction of sensitive data.

## Architecture

### Components

1. **WinstonLoggerService** (`src/common/services/winston-logger.service.ts`)
   - Structured logging with Winston
   - Daily rotating file logs
   - Separate logs for: application, errors, HTTP, and audit trails
   - Automatic log retention and compression

2. **LoggingInterceptor** (`src/common/interceptors/logging.interceptor.ts`)
   - Logs all HTTP requests/responses
   - Automatic redaction of sensitive fields
   - Performance tracking (request duration)
   - Integration with Winston for structured storage

3. **AuditInterceptor** (`src/common/interceptors/audit.interceptor.ts`)
   - Tracks business-critical operations
   - Severity-based logging (LOW, MEDIUM, HIGH, CRITICAL)
   - Database persistence for high/critical operations
   - Automatic entity type and ID extraction

4. **CorrelationIdMiddleware** (`src/common/middleware/correlation-id.middleware.ts`)
   - Generates unique correlation ID per request
   - Propagates ID through request lifecycle
   - Returns ID in response headers for client-side tracking

## Log Types

### 1. HTTP Logs
All incoming requests and responses:
```
→ POST /api/v1/auctions/bid | User: abc123 | IP: 192.168.1.1 | CID: uuid
← POST /api/v1/auctions/bid - 201 (234ms) | User: abc123
```

### 2. Audit Logs
Business-critical operations (stored in DB + files):
```
AUDIT: POST /api/v1/admin/auctions/:id/results on Auction:xyz789
  - Severity: CRITICAL
  - User: admin-id
  - IP: 192.168.1.1
  - Correlation ID: uuid
```

### 3. Security Logs
Authentication, authorization, and security events:
```
SECURITY: LOGIN_FAILED
  - Severity: MEDIUM
  - User: user@example.com
  - IP: 192.168.1.1
```

### 4. Business Logs
Domain-specific business events:
```
BUSINESS: BID_ALLOCATED
  - Category: AUCTION
  - User: user-id
  - Entity: bid-id
  - Amount: 10000
```

## File Structure

```
logs/
├── application-2026-01-15.log      # All logs (retained 14 days)
├── error-2026-01-15.log            # Errors only (retained 30 days)
├── http-2026-01-15.log             # HTTP requests (retained 7 days)
├── audit-2026-01-15.log            # Audit trail (retained 90 days)
├── exceptions.log                   # Unhandled exceptions
└── rejections.log                   # Unhandled promise rejections
```

## Environment Variables

```bash
# Logging Configuration
NODE_ENV=production                 # 'production' or 'development'
LOG_LEVEL=info                      # debug, info, warn, error
ENABLE_FILE_LOGGING=true            # Enable file-based logs (auto in production)
```

## Sensitive Data Redaction

Automatically redacts sensitive fields from logs:
- `password`
- `refreshToken`, `accessToken`, `token`
- `authorization`
- `secret`, `apiKey`, `webhookSecret`
- `x-webhook-secret`

## Log Levels

- **debug**: Development-only verbose logs
- **info**: General informational messages
- **warn**: Warning conditions (non-critical)
- **error**: Error conditions
- **http**: HTTP request/response logs (custom level)

## Usage in Services

### Standard Logging
```typescript
import { Logger } from '@nestjs/common';

export class MyService {
  private readonly logger = new Logger(MyService.name);

  async someMethod() {
    this.logger.log('Operation started');
    this.logger.warn('Warning condition detected');
    this.logger.error('Operation failed', error.stack);
  }
}
```

### Structured Logging (Winston)
```typescript
import { WinstonLoggerService } from '../common/services/winston-logger.service';

export class MyService {
  private readonly winstonLogger: WinstonLoggerService;

  constructor() {
    this.winstonLogger = new WinstonLoggerService('MyService');
  }

  async criticalOperation() {
    this.winstonLogger.logBusiness({
      event: 'CRITICAL_OPERATION',
      category: 'AUCTION',
      userId: 'user-id',
      entityId: 'auction-id',
      amount: 100000,
      metadata: { reason: 'allocation' },
      correlationId: req.correlationId,
    });
  }

  async securityEvent() {
    this.winstonLogger.logSecurity({
      event: 'SUSPICIOUS_LOGIN',
      userId: 'user-id',
      ip: '192.168.1.1',
      severity: 'HIGH',
      details: { attempts: 5 },
    });
  }
}
```

## Audit Trail Database

Critical operations are persisted to the `AuditLog` table:

```prisma
model AuditLog {
  id         String   @id @default(uuid())
  userId     String?
  action     String
  entityType String
  entityId   String
  oldValue   String?
  newValue   String?
  ipAddress  String?
  userAgent  String?
  createdAt  DateTime @default(now())
}
```

## Correlation ID Tracking

Every request gets a unique correlation ID for end-to-end tracking:

1. Client sends `X-Correlation-Id` header (optional)
2. Server generates one if not provided
3. ID is available in `req.correlationId`
4. Server returns ID in `X-Correlation-Id` response header
5. All logs include the correlation ID

This enables tracing a single request across:
- HTTP logs
- Service logs
- Audit logs
- Database operations
- External API calls

## Production Best Practices

1. **Enable file logging**: Set `ENABLE_FILE_LOGGING=true`
2. **Set appropriate log level**: Use `LOG_LEVEL=info` in production
3. **Monitor log file size**: Logs auto-rotate and compress
4. **Set up log aggregation**: Forward logs to ELK, Datadog, CloudWatch, etc.
5. **Regular log review**: Check audit logs for security events
6. **Retention policies**: Adjust retention in `winston-logger.service.ts`

## Security Considerations

- Sensitive data is automatically redacted
- Audit logs are retained for 90 days (compliance requirement)
- Failed operations are always logged
- IP addresses and user agents are captured
- Correlation IDs enable forensic investigation

## Log Analysis Examples

### Find all failed login attempts
```bash
grep "LOGIN_FAILED" logs/audit-*.log
```

### Track a specific request
```bash
grep "correlation-id-here" logs/http-*.log
```

### Find critical security events
```bash
grep "CRITICAL" logs/audit-*.log
```

### Monitor slow requests (>3s)
```bash
grep "3[0-9][0-9][0-9]ms\|[4-9][0-9][0-9][0-9]ms" logs/http-*.log
```

## Next Steps

Consider adding:
- **Log aggregation service** (Datadog, CloudWatch, ELK)
- **Real-time alerting** for critical errors
- **Log analysis dashboard** for operations team
- **Automated log backup** to S3 or cloud storage
