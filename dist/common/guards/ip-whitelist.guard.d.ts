import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
export declare class IpWhitelistGuard implements CanActivate {
    private configService;
    private reflector;
    constructor(configService: ConfigService, reflector: Reflector);
    canActivate(context: ExecutionContext): boolean;
    private getClientIp;
}
