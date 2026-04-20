"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcrypt"));
const crypto = __importStar(require("crypto"));
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
let AuthService = class AuthService {
    prisma;
    jwtService;
    config;
    emailService;
    maxFailedLogins;
    constructor(prisma, jwtService, config, emailService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.config = config;
        this.emailService = emailService;
        this.maxFailedLogins = parseInt(this.config.get('MAX_FAILED_LOGINS') || '5', 10);
    }
    async validateUser(email, password) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            return null;
        }
        if (user.status === 'SUSPENDED') {
            return null;
        }
        const passwordMatches = await bcrypt.compare(password, user.password);
        if (passwordMatches) {
            if (user.failedLoginAttempts > 0) {
                await this.prisma.user.update({
                    where: { id: user.id },
                    data: { failedLoginAttempts: 0 },
                });
            }
            const { password, ...result } = user;
            return result;
        }
        const newFailedAttempts = (user.failedLoginAttempts || 0) + 1;
        const shouldSuspend = newFailedAttempts >= this.maxFailedLogins;
        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                failedLoginAttempts: newFailedAttempts,
                status: shouldSuspend ? 'SUSPENDED' : user.status,
            },
        });
        return null;
    }
    async register(registerDto) {
        const { email, password, ...rest } = registerDto;
        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            throw new common_1.ForbiddenException('Email already in use');
        }
        const hashedPassword = await this.hashData(password);
        const sanitizedData = {
            ...rest,
            tinNumber: rest.tinNumber?.trim() || null,
            bvnNumber: rest.bvnNumber?.trim() || null,
            ghanaCardNumber: rest.ghanaCardNumber?.trim() || null,
            organizationName: rest.organizationName?.trim() || null,
            registrationNumber: rest.registrationNumber?.trim() || null,
            jobTitle: rest.jobTitle?.trim() || null,
            department: rest.department?.trim() || null,
            dateOfBirth: rest.dateOfBirth?.trim() || null,
        };
        if (sanitizedData.dateOfBirth) {
            const dob = new Date(sanitizedData.dateOfBirth);
            if (isNaN(dob.getTime())) {
                throw new common_1.BadRequestException('Invalid dateOfBirth format');
            }
            const now = new Date();
            if (dob > now) {
                throw new common_1.BadRequestException('Date of birth cannot be in the future');
            }
            const age = (now.getTime() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
            if (age < 18) {
                throw new common_1.BadRequestException('User must be at least 18 years old');
            }
            sanitizedData.dateOfBirth = dob;
        }
        const user = await this.prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                ...sanitizedData,
            },
        });
        if (user.status === 'PENDING') {
            await this.emailService.sendAccountPendingEmail(user.email, user.firstName || 'Valued Customer', user.id);
            return {
                message: 'Account created successfully! Your account is pending authorization and will be reviewed by an administrator. You will receive a notification once your account is approved.'
            };
        }
        else {
            const tokens = await this.getTokens(user.id, user.email, user.role);
            await this.updateRefreshToken(user.id, tokens.refreshToken);
            await this.emailService.sendWelcomeEmail(user.email, user.firstName || 'Valued Customer', user.id);
            return {
                message: 'Account created successfully!',
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken
            };
        }
    }
    async login(user) {
        try {
            const fullUser = await this.prisma.user.findUnique({
                where: { id: user.id },
            });
            if (!fullUser) {
                throw new common_1.UnauthorizedException('User not found');
            }
            if (fullUser.status !== 'ACTIVE') {
                throw new common_1.UnauthorizedException('Account is not active');
            }
            const tokens = await this.getTokens(fullUser.id, fullUser.email, fullUser.role);
            await this.updateRefreshToken(fullUser.id, tokens.refreshToken);
            await this.prisma.user.update({
                where: { id: fullUser.id },
                data: { lastLoginAt: new Date() },
            });
            return tokens;
        }
        catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }
    async logout(userId) {
        await this.prisma.user.updateMany({
            where: {
                id: userId,
                refreshToken: { not: null },
            },
            data: { refreshToken: null },
        });
    }
    async refreshTokens(userId, refreshToken) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user || !user.refreshToken) {
            throw new common_1.ForbiddenException('Access Denied');
        }
        const refreshTokenMatches = await bcrypt.compare(refreshToken, user.refreshToken);
        if (!refreshTokenMatches)
            throw new common_1.ForbiddenException('Access Denied');
        const tokens = await this.getTokens(user.id, user.email, user.role);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
        return tokens;
    }
    async updateRefreshToken(userId, refreshToken) {
        const hashedRefreshToken = await this.hashData(refreshToken);
        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: hashedRefreshToken },
        });
    }
    async hashData(data) {
        return await bcrypt.hash(data, 10);
    }
    async getTokens(userId, email, role) {
        const payload = {
            sub: userId,
            email,
            role,
        };
        const refreshJwtService = new jwt_1.JwtService({
            secret: this.config.get('JWT_REFRESH_SECRET'),
            signOptions: {
                expiresIn: (this.config.get('JWT_REFRESH_EXPIRES_IN') || '7d'),
            },
        });
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload),
            refreshJwtService.signAsync(payload),
        ]);
        return {
            accessToken,
            refreshToken,
        };
    }
    async updateProfile(userId, updateProfileDto) {
        const sanitizedData = {
            ...updateProfileDto,
            ghanaCardNumber: updateProfileDto.ghanaCardNumber?.trim() || null,
            tinNumber: updateProfileDto.tinNumber?.trim() || null,
            bvnNumber: updateProfileDto.bvnNumber?.trim() || null,
            organizationName: updateProfileDto.organizationName?.trim() || null,
            registrationNumber: updateProfileDto.registrationNumber?.trim() || null,
            jobTitle: updateProfileDto.jobTitle?.trim() || null,
            department: updateProfileDto.department?.trim() || null,
        };
        if (sanitizedData.dateOfBirth) {
            const dob = new Date(sanitizedData.dateOfBirth);
            const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
            if (age < 18) {
                throw new common_1.BadRequestException('User must be at least 18 years old');
            }
            if (dob > new Date()) {
                throw new common_1.BadRequestException('Date of birth cannot be in the future');
            }
            sanitizedData.dateOfBirth = dob;
        }
        const user = await this.prisma.user.update({
            where: { id: userId },
            data: sanitizedData,
        });
        const { password, refreshToken, ...result } = user;
        return result;
    }
    async forgotPassword(forgotPasswordDto) {
        const { email } = forgotPasswordDto;
        const user = await this.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            return {
                message: 'If an account with that email exists, a password reset link has been sent.',
            };
        }
        const resetToken = crypto.randomBytes(32).toString('hex');
        const hashedToken = await bcrypt.hash(resetToken, 10);
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1);
        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                resetPasswordToken: hashedToken,
                resetPasswordExpires: expiresAt,
            },
        });
        await this.emailService.sendPasswordResetEmail(email, resetToken);
        return {
            message: 'If an account with that email exists, a password reset link has been sent.',
        };
    }
    async verifyResetToken(verifyResetTokenDto) {
        const { token } = verifyResetTokenDto;
        const users = await this.prisma.user.findMany({
            where: {
                resetPasswordToken: { not: null },
                resetPasswordExpires: { gte: new Date() },
            },
        });
        for (const user of users) {
            if (!user.resetPasswordToken)
                continue;
            const isValid = await bcrypt.compare(token, user.resetPasswordToken);
            if (isValid) {
                return { valid: true, message: 'Reset token is valid' };
            }
        }
        throw new common_1.BadRequestException('Invalid or expired reset token');
    }
    async resetPassword(resetPasswordDto) {
        const { token, password } = resetPasswordDto;
        const users = await this.prisma.user.findMany({
            where: {
                resetPasswordToken: { not: null },
                resetPasswordExpires: { gte: new Date() },
            },
        });
        let targetUser = null;
        for (const user of users) {
            if (!user.resetPasswordToken)
                continue;
            const isValid = await bcrypt.compare(token, user.resetPasswordToken);
            if (isValid) {
                targetUser = user;
                break;
            }
        }
        if (!targetUser) {
            throw new common_1.BadRequestException('Invalid or expired reset token');
        }
        const hashedPassword = await this.hashData(password);
        await this.prisma.user.update({
            where: { id: targetUser.id },
            data: {
                password: hashedPassword,
                resetPasswordToken: null,
                resetPasswordExpires: null,
                refreshToken: null,
            },
        });
        await this.emailService.sendPasswordResetConfirmation(targetUser.email);
        return {
            message: 'Password has been successfully reset. You can now sign in with your new password.',
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService,
        email_service_1.EmailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map