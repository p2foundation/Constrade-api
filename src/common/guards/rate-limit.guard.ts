import { Injectable, ExecutionContext, HttpException, HttpStatus, CanActivate, Logger } from '@nestjs/common';
import { Request } from 'express';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly logger = new Logger(RateLimitGuard.name);
  private readonly rateLimitStore = new Map<string, RateLimitEntry>();
  private readonly defaultLimit = parseInt(process.env.RATE_LIMIT_MAX || '100', 10);
  private readonly defaultWindow = parseInt(process.env.RATE_LIMIT_WINDOW || '60', 10) * 1000; // Convert to ms

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    // Skip rate limiting for health checks and internal endpoints
    if (request.path.startsWith('/health') || request.path.startsWith('/metrics')) {
      return true;
    }

    const identifier = this.getIdentifier(request);
    const limit = this.getLimitForPath(request.path);
    const window = this.defaultWindow;

    const now = Date.now();
    const entry = this.rateLimitStore.get(identifier);

    // Clean up expired entries periodically
    if (Math.random() < 0.01) {
      this.cleanupExpiredEntries(now);
    }

    if (!entry || entry.resetTime < now) {
      // Create new entry
      this.rateLimitStore.set(identifier, {
        count: 1,
        resetTime: now + window,
      });
      return true;
    }

    if (entry.count >= limit) {
      // Rate limit exceeded
      const userId = (request.user as any)?.id || 'anonymous';
      const ip = this.getClientIp(request);
      this.logger.warn(`🚫 Rate limit exceeded: User ${userId} from IP ${ip} on ${request.method} ${request.path}`);

      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Too many requests. Please try again later.',
          error: 'Too Many Requests',
          retryAfter: Math.ceil((entry.resetTime - now) / 1000),
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Increment count
    entry.count++;
    return true;
  }

  private getIdentifier(request: Request): string {
    // Use user ID if authenticated, otherwise use IP
    return (request.user as any)?.id || this.getClientIp(request);
  }

  private getClientIp(request: Request): string {
    return (
      request.headers['x-forwarded-for']?.toString().split(',')[0] ||
      request.headers['x-real-ip']?.toString() ||
      request.ip ||
      request.socket.remoteAddress ||
      'unknown'
    );
  }

  private getLimitForPath(path: string): number {
    // Stricter limits for sensitive endpoints
    if (path.includes('/auth/login') || path.includes('/auth/register')) {
      return 5; // 5 attempts per minute for auth
    }
    if (path.includes('/admin')) {
      return 50; // 50 requests per minute for admin
    }
    if (path.includes('/payment') || path.includes('/bid')) {
      return 20; // 20 requests per minute for financial operations
    }
    return this.defaultLimit;
  }

  private cleanupExpiredEntries(now: number): void {
    for (const [key, entry] of this.rateLimitStore.entries()) {
      if (entry.resetTime < now) {
        this.rateLimitStore.delete(key);
      }
    }
  }
}

