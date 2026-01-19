import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';

@Injectable()
export class IpWhitelistGuard implements CanActivate {
  constructor(
    private configService: ConfigService,
    private reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    // Check if IP whitelisting is required for this user's role
    const privilegedRoles: UserRole[] = [
      UserRole.ADMIN,
      UserRole.SUPER_ADMIN,
      UserRole.DEVELOPER,
      UserRole.ANALYST,
    ];

    if (!privilegedRoles.includes(user.role)) {
      return true; // Non-privileged users don't need IP whitelisting
    }

    // Get client IP
    const clientIp = this.getClientIp(request);

    // Get allowed IPs from environment
    const allowedIpsString = this.configService.get<string>('ADMIN_ALLOWED_IPS');
    
    if (!allowedIpsString) {
      // If no IPs configured, log warning but allow (for development)
      console.warn('⚠️ WARNING: No ADMIN_ALLOWED_IPS configured. IP whitelisting disabled.');
      return true;
    }

    const allowedIps = allowedIpsString.split(',').map(ip => ip.trim());

    // Check if client IP is in whitelist
    if (!allowedIps.includes(clientIp)) {
      console.error(`🚫 IP BLOCKED: ${clientIp} attempted to access with role ${user.role}`);
      throw new ForbiddenException(
        `Access denied. Your IP address (${clientIp}) is not authorized for ${user.role} access.`
      );
    }

    console.log(`✅ IP ALLOWED: ${clientIp} accessing with role ${user.role}`);
    return true;
  }

  private getClientIp(request: any): string {
    // Try various headers for IP (in order of preference)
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
