import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';
import { WinstonLoggerService } from '../services/winston-logger.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);
  private readonly winstonLogger: WinstonLoggerService;

  constructor(private prisma: PrismaService) {
    this.winstonLogger = new WinstonLoggerService('AUDIT');
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const startTime = Date.now();

    // Extract request details
    const method = request.method;
    const url = request.url;
    const ip = this.getClientIp(request);
    const userAgent = request.headers['user-agent'] || 'unknown';
    const correlationId = request.correlationId;

    return next.handle().pipe(
      tap({
        next: async (data) => {
          const duration = Date.now() - startTime;

          // Log sensitive operations
          if (this.isSensitiveOperation(method, url)) {
            const auditData = {
              action: `${method} ${url}`,
              userId: user?.id,
              entityType: this.extractEntityType(url),
              entityId: this.extractEntityId(url, data),
              ip,
              userAgent,
              correlationId,
              severity: this.getSeverity(method, url) as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
              newValue: {
                role: user?.role,
                email: user?.email,
                status: 'SUCCESS',
                duration,
              },
            };

            // Log to Winston (structured file logs)
            this.winstonLogger.logAudit(auditData);

            // Log critical operations to database
            if (auditData.severity === 'CRITICAL' || auditData.severity === 'HIGH') {
              await this.logToDatabase(auditData);
            }
          }
        },
        error: async (error) => {
          const duration = Date.now() - startTime;

          // Always log failed sensitive operations
          if (this.isSensitiveOperation(method, url)) {
            const auditData = {
              action: `${method} ${url}`,
              userId: user?.id,
              entityType: this.extractEntityType(url),
              entityId: this.extractEntityId(url, null),
              ip,
              userAgent,
              correlationId,
              severity: 'HIGH' as 'HIGH',
              newValue: {
                role: user?.role,
                email: user?.email,
                status: 'FAILED',
                duration,
                error: error.message,
                statusCode: error.status || error.statusCode || 500,
              },
            };

            // Log to Winston
            this.winstonLogger.logAudit(auditData);

            // Always log failures to database
            await this.logToDatabase(auditData);
          }
        },
      }),
    );
  }

  private isSensitiveOperation(method: string, url: string): boolean {
    const sensitivePatterns = [
      '/admin/',
      '/auth/login',
      '/auth/register',
      '/users/.*/role',
      '/users/.*/status',
      '/users/.*/activate',
      '/users/.*/suspend',
      '/users/.*/deactivate',
      '/bog/',
      '/auctions/bid',
      '/auctions/.*/results',
      '/auctions/.*/open',
      '/auctions/.*/close',
      '/payment',
      '/kyc/.*/approve',
      '/kyc/.*/reject',
      '/trading/orders',
      '/contracts/generate',
      '/settlements',
    ];

    return sensitivePatterns.some(pattern => 
      new RegExp(pattern).test(url)
    );
  }

  private getSeverity(method: string, url: string): string {
    // Critical operations
    if (url.includes('/admin/users') && ['PUT', 'DELETE'].includes(method)) return 'CRITICAL';
    if (url.includes('/results') || url.includes('/process')) return 'CRITICAL';
    if (url.includes('/payment') && method === 'POST') return 'CRITICAL';
    if (url.includes('/settlements') && method === 'POST') return 'CRITICAL';
    
    // High severity
    if (url.includes('/admin/')) return 'HIGH';
    if (url.includes('/bog/')) return 'HIGH';
    if (url.includes('/kyc/approve') || url.includes('/kyc/reject')) return 'HIGH';
    
    // Medium severity
    if (url.includes('/auctions/bid')) return 'MEDIUM';
    if (url.includes('/trading/orders')) return 'MEDIUM';
    
    return 'LOW';
  }

  private extractEntityType(url: string): string {
    if (url.includes('/auctions')) return 'Auction';
    if (url.includes('/bids') || url.includes('/bid')) return 'Bid';
    if (url.includes('/users')) return 'User';
    if (url.includes('/payments')) return 'Payment';
    if (url.includes('/settlements')) return 'Settlement';
    if (url.includes('/kyc')) return 'KYC';
    if (url.includes('/trading')) return 'Trade';
    if (url.includes('/contracts')) return 'Contract';
    return 'Unknown';
  }

  private extractEntityId(url: string, data: any): string {
    // Try to extract ID from URL path
    const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
    const match = url.match(uuidPattern);
    if (match) return match[0];

    // Try to extract from response data
    if (data?.id) return data.id;
    if (data?.auction?.id) return data.auction.id;
    if (data?.bid?.id) return data.bid.id;
    if (data?.order?.id) return data.order.id;

    return 'unknown';
  }

  private async logToDatabase(data: {
    action: string;
    userId?: string;
    entityType: string;
    entityId: string;
    ip: string;
    userAgent: string;
    correlationId?: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    newValue?: any;
  }) {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: data.userId || undefined,
          action: data.action,
          entityType: data.entityType,
          entityId: data.entityId,
          newValue: data.newValue ? JSON.stringify(data.newValue) : undefined,
          ipAddress: data.ip,
          userAgent: data.userAgent,
        },
      });
    } catch (error) {
      // Don't throw - audit logging should never break the main flow
      this.logger.error(`Failed to log audit to database: ${error.message}`);
    }
  }

  private getClientIp(request: any): string {
    return (
      request.headers['x-forwarded-for']?.split(',')[0].trim() ||
      request.headers['x-real-ip'] ||
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress ||
      request.ip ||
      'unknown'
    );
  }
}
