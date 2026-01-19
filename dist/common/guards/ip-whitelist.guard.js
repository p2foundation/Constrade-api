"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IpWhitelistGuard = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const client_1 = require("@prisma/client");
let IpWhitelistGuard = class IpWhitelistGuard {
    configService;
    reflector;
    constructor(configService, reflector) {
        this.configService = configService;
        this.reflector = reflector;
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            return false;
        }
        const privilegedRoles = [
            client_1.UserRole.ADMIN,
            client_1.UserRole.SUPER_ADMIN,
            client_1.UserRole.DEVELOPER,
            client_1.UserRole.ANALYST,
        ];
        if (!privilegedRoles.includes(user.role)) {
            return true;
        }
        const clientIp = this.getClientIp(request);
        const allowedIpsString = this.configService.get('ADMIN_ALLOWED_IPS');
        if (!allowedIpsString) {
            console.warn('⚠️ WARNING: No ADMIN_ALLOWED_IPS configured. IP whitelisting disabled.');
            return true;
        }
        const allowedIps = allowedIpsString.split(',').map(ip => ip.trim());
        if (!allowedIps.includes(clientIp)) {
            console.error(`🚫 IP BLOCKED: ${clientIp} attempted to access with role ${user.role}`);
            throw new common_1.ForbiddenException(`Access denied. Your IP address (${clientIp}) is not authorized for ${user.role} access.`);
        }
        console.log(`✅ IP ALLOWED: ${clientIp} accessing with role ${user.role}`);
        return true;
    }
    getClientIp(request) {
        return (request.headers['x-forwarded-for']?.split(',')[0].trim() ||
            request.headers['x-real-ip'] ||
            request.connection?.remoteAddress ||
            request.socket?.remoteAddress ||
            request.ip ||
            'unknown');
    }
};
exports.IpWhitelistGuard = IpWhitelistGuard;
exports.IpWhitelistGuard = IpWhitelistGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        core_1.Reflector])
], IpWhitelistGuard);
//# sourceMappingURL=ip-whitelist.guard.js.map