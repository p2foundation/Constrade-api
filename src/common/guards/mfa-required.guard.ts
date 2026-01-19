import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@prisma/client';

@Injectable()
export class MfaRequiredGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    // Roles that require MFA
    const mfaRequiredRoles: UserRole[] = [
      UserRole.ADMIN,
      UserRole.SUPER_ADMIN,
      UserRole.DEVELOPER,
      UserRole.COMPLIANCE_OFFICER,
    ];

    // Check if user's role requires MFA
    if (mfaRequiredRoles.includes(user.role)) {
      if (!user.twoFactorEnabled) {
        throw new UnauthorizedException(
          'Multi-factor authentication is required for your account. Please enable MFA in your security settings.'
        );
      }

      // Check if MFA was verified in this session
      if (!request.session?.mfaVerified) {
        throw new UnauthorizedException(
          'Please verify your MFA token to continue.'
        );
      }
    }

    return true;
  }
}
