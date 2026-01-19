"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MfaRequiredGuard = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let MfaRequiredGuard = class MfaRequiredGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            return false;
        }
        const mfaRequiredRoles = [
            client_1.UserRole.ADMIN,
            client_1.UserRole.SUPER_ADMIN,
            client_1.UserRole.DEVELOPER,
            client_1.UserRole.COMPLIANCE_OFFICER,
        ];
        if (mfaRequiredRoles.includes(user.role)) {
            if (!user.twoFactorEnabled) {
                throw new common_1.UnauthorizedException('Multi-factor authentication is required for your account. Please enable MFA in your security settings.');
            }
            if (!request.session?.mfaVerified) {
                throw new common_1.UnauthorizedException('Please verify your MFA token to continue.');
            }
        }
        return true;
    }
};
exports.MfaRequiredGuard = MfaRequiredGuard;
exports.MfaRequiredGuard = MfaRequiredGuard = __decorate([
    (0, common_1.Injectable)()
], MfaRequiredGuard);
//# sourceMappingURL=mfa-required.guard.js.map