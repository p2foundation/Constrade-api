import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WinstonLoggerService } from '../services/winston-logger.service';

function redact(obj: any): any {
  try {
    const clone = JSON.parse(JSON.stringify(obj ?? {}));
    const redactKeys = [
      'password',
      'refreshToken',
      'accessToken',
      'authorization',
      'token',
      'secret',
      'apiKey',
      'api_key',
      'webhookSecret',
      'x-webhook-secret',
    ];
    const walk = (o: any) => {
      if (!o || typeof o !== 'object') return;
      for (const k of Object.keys(o)) {
        if (redactKeys.some(key => k.toLowerCase().includes(key.toLowerCase()))) {
          o[k] = '[REDACTED]';
        } else if (typeof o[k] === 'object') {
          walk(o[k]);
        }
      }
    };
    walk(clone);
    return clone;
  } catch {
    return {};
  }
}

function getClientIp(req: any): string {
  return (
    req.headers['x-forwarded-for']?.split(',')[0].trim() ||
    req.headers['x-real-ip'] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip ||
    'unknown'
  );
}

function truncateForLog(data: any, maxLength: number = 1000): any {
  const str = JSON.stringify(data);
  if (str.length <= maxLength) return data;
  return `${str.substring(0, maxLength)}... [TRUNCATED ${str.length - maxLength} chars]`;
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');
  private readonly winstonLogger: WinstonLoggerService;

  constructor() {
    this.winstonLogger = new WinstonLoggerService('HTTP');
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req: any = context.switchToHttp().getRequest();
    const { method, url, headers, query, body, user, correlationId } = req || {};
    const start = Date.now();
    const ip = getClientIp(req);
    const userAgent = headers?.['user-agent'] || 'unknown';
    const userId = user?.id || user?.sub;

    // Log incoming request (only for important endpoints or errors)
    const isImportantEndpoint = this.isImportantEndpoint(method, url);
    
    if (isImportantEndpoint) {
      this.logger.log(
        `→ ${method} ${url} | User: ${userId || 'anonymous'} | IP: ${ip}${correlationId ? ` | CID: ${correlationId}` : ''}`,
      );
    }

    return next.handle().pipe(
      tap({
        next: (data) => {
          const duration = Date.now() - start;
          const res = context.switchToHttp().getResponse();
          const statusCode = res.statusCode || 200;

          if (isImportantEndpoint || duration > 3000) {
            this.logger.log(
              `← ${method} ${url} - ${statusCode} (${duration}ms)${userId ? ` | User: ${userId}` : ''}`,
            );
          }

          // Log to Winston for structured storage
          this.winstonLogger.logHttp({
            method,
            url,
            statusCode,
            duration,
            userId,
            ip,
            userAgent,
            correlationId,
            requestBody: redact(body),
            responseBody: truncateForLog(redact(data), 500),
          });
        },
        error: (err) => {
          const duration = Date.now() - start;
          const status = err?.status || err?.statusCode || 500;
          
          this.logger.error(
            `✖ ${method} ${url} - ${status} (${duration}ms) | ${err?.message}${userId ? ` | User: ${userId}` : ''}${correlationId ? ` | CID: ${correlationId}` : ''}`,
          );

          // Log error to Winston with full context
          this.winstonLogger.logHttp({
            method,
            url,
            statusCode: status,
            duration,
            userId,
            ip,
            userAgent,
            correlationId,
            requestBody: redact(body),
            responseBody: truncateForLog(redact(err?.response), 500),
            error: err?.message,
          });
        },
      }),
    );
  }

  private isImportantEndpoint(method: string, url: string): boolean {
    // Log all mutations (POST, PUT, PATCH, DELETE)
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return true;
    }

    // Log important GET endpoints
    const importantPatterns = [
      '/admin/',
      '/auth/',
      '/bog/',
      '/payments/',
      '/kyc/',
      '/auctions/bid',
      '/auctions/my-',
      '/trading/orders',
      '/trading/trades',
      '/portfolio',
      '/contracts',
      '/settlements',
    ];

    return importantPatterns.some(pattern => url.includes(pattern));
  }
}
