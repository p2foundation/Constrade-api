import { ForbiddenException, Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyResetTokenDto } from './dto/verify-reset-token.dto';
import { RegisterResponseDto } from './dto/auth.dto';
import { EmailService } from '../email/email.service';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class AuthService {
  private readonly maxFailedLogins: number;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private emailService: EmailService,
  ) {
    this.maxFailedLogins = parseInt(this.config.get<string>('MAX_FAILED_LOGINS') || '5', 10);
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return null;
    }

    // Block login attempts if account is suspended
    if (user.status === 'SUSPENDED') {
      return null;
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (passwordMatches) {
      // Reset failed login attempts on successful login
      if (user.failedLoginAttempts > 0) {
        await this.prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: 0 },
        });
      }

      const { password, ...result } = user;
      return result;
    }

    // Increment failed login attempts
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

  async register(registerDto: RegisterDto): Promise<RegisterResponseDto> {
    const { email, password, ...rest } = registerDto;
    
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ForbiddenException('Email already in use');
    }

    // Hash password
    const hashedPassword = await this.hashData(password);

    // Transform empty strings to null for unique fields to avoid constraint violations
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
    } as any;

    // Validate and normalize dateOfBirth if provided (expects ISO string)
    if (sanitizedData.dateOfBirth) {
      const dob = new Date(sanitizedData.dateOfBirth);
      if (isNaN(dob.getTime())) {
        throw new BadRequestException('Invalid dateOfBirth format');
      }
      const now = new Date();
      if (dob > now) {
        throw new BadRequestException('Date of birth cannot be in the future');
      }
      const age = (now.getTime() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
      if (age < 18) {
        throw new BadRequestException('User must be at least 18 years old');
      }
      sanitizedData.dateOfBirth = dob;
    }

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        ...sanitizedData,
      },
    });

    // Send registration email based on account status
    if (user.status === 'PENDING') {
      // Send pending approval email for institutional accounts
      await this.emailService.sendAccountPendingEmail(user.email, user.firstName || 'Valued Customer', user.id);
      
      // Return message only - no tokens for PENDING users
      return {
        message: 'Account created successfully! Your account is pending authorization and will be reviewed by an administrator. You will receive a notification once your account is approved.'
      };
    } else {
      // Generate tokens for ACTIVE users
      const tokens = await this.getTokens(user.id, user.email, user.role);
      
      // Update refresh token in the database
      await this.updateRefreshToken(user.id, tokens.refreshToken);

      // Send welcome email for immediately active accounts
      await this.emailService.sendWelcomeEmail(user.email, user.firstName || 'Valued Customer', user.id);

      // Return tokens for active users
      return {
        message: 'Account created successfully!',
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken
      };
    }
  }

  async login(user: any) {
    try {
      // Find user with full details
      const fullUser = await this.prisma.user.findUnique({
        where: { id: user.id },
      });

      if (!fullUser) {
        throw new UnauthorizedException('User not found');
      }

      // Check user status
      if (fullUser.status !== 'ACTIVE') {
        throw new UnauthorizedException('Account is not active');
      }

      // Generate tokens
      const tokens = await this.getTokens(fullUser.id, fullUser.email, fullUser.role);
      
      // Update refresh token in the database
      await this.updateRefreshToken(fullUser.id, tokens.refreshToken);

      // Update last login
      await this.prisma.user.update({
        where: { id: fullUser.id },
        data: { lastLoginAt: new Date() },
      });

      return tokens;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async logout(userId: string) {
    // Remove refresh token
    await this.prisma.user.updateMany({
      where: {
        id: userId,
        refreshToken: { not: null },
      },
      data: { refreshToken: null },
    });
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.refreshToken) {
      throw new ForbiddenException('Access Denied');
    }

    const refreshTokenMatches = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!refreshTokenMatches) throw new ForbiddenException('Access Denied');

    const tokens = await this.getTokens(user.id, user.email, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  // Helper methods
  private async updateRefreshToken(userId: string, refreshToken: string) {
    const hashedRefreshToken = await this.hashData(refreshToken);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: hashedRefreshToken },
    });
  }

  private async hashData(data: string): Promise<string> {
    return await bcrypt.hash(data, 10);
  }

  private async getTokens(userId: string, email: string, role: string): Promise<Tokens> {
    const payload: JwtPayload = {
      sub: userId,
      email,
      role,
    };

    // Create a separate JWT service instance for refresh tokens
    const refreshJwtService = new JwtService({
      secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      signOptions: {
        expiresIn: (this.config.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d') as any,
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

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    // Sanitize empty strings to null for unique fields to avoid constraint violations
    const sanitizedData: any = {
      ...updateProfileDto,
      ghanaCardNumber: updateProfileDto.ghanaCardNumber?.trim() || null,
      tinNumber: updateProfileDto.tinNumber?.trim() || null,
      bvnNumber: updateProfileDto.bvnNumber?.trim() || null,
      organizationName: updateProfileDto.organizationName?.trim() || null,
      registrationNumber: updateProfileDto.registrationNumber?.trim() || null,
      jobTitle: updateProfileDto.jobTitle?.trim() || null,
      department: updateProfileDto.department?.trim() || null,
    };

    // Validate dateOfBirth if provided
    if (sanitizedData.dateOfBirth) {
      const dob = new Date(sanitizedData.dateOfBirth);
      const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
      
      if (age < 18) {
        throw new BadRequestException('User must be at least 18 years old');
      }
      
      if (dob > new Date()) {
        throw new BadRequestException('Date of birth cannot be in the future');
      }
      sanitizedData.dateOfBirth = dob;
    }

    // Update user profile
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: sanitizedData,
    });

    // Remove password from response
    const { password, refreshToken, ...result } = user;
    return result;
  }

  // ============================================================================
  // PASSWORD RESET METHODS
  // ============================================================================

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;

    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // Don't reveal if user exists or not (security best practice)
    if (!user) {
      return {
        message: 'If an account with that email exists, a password reset link has been sent.',
      };
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = await bcrypt.hash(resetToken, 10);

    // Set token expiration (1 hour from now)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    // Save hashed token to database
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: expiresAt,
      },
    });

    // Send reset email
    await this.emailService.sendPasswordResetEmail(email, resetToken);

    return {
      message: 'If an account with that email exists, a password reset link has been sent.',
    };
  }

  async verifyResetToken(verifyResetTokenDto: VerifyResetTokenDto) {
    const { token } = verifyResetTokenDto;

    // Find all users with non-expired reset tokens
    const users = await this.prisma.user.findMany({
      where: {
        resetPasswordToken: { not: null },
        resetPasswordExpires: { gte: new Date() },
      },
    });

    // Check if token matches any user
    for (const user of users) {
      // Type guard: ensure resetPasswordToken is not null
      if (!user.resetPasswordToken) continue;
      
      const isValid = await bcrypt.compare(token, user.resetPasswordToken);
      if (isValid) {
        return { valid: true, message: 'Reset token is valid' };
      }
    }

    throw new BadRequestException('Invalid or expired reset token');
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { token, password } = resetPasswordDto;

    // Find all users with non-expired reset tokens
    const users = await this.prisma.user.findMany({
      where: {
        resetPasswordToken: { not: null },
        resetPasswordExpires: { gte: new Date() },
      },
    });

    // Find user with matching token
    let targetUser: typeof users[0] | null = null;
    for (const user of users) {
      // Type guard: ensure resetPasswordToken is not null
      if (!user.resetPasswordToken) continue;
      
      const isValid = await bcrypt.compare(token, user.resetPasswordToken);
      if (isValid) {
        targetUser = user;
        break;
      }
    }

    if (!targetUser) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Hash new password
    const hashedPassword = await this.hashData(password);

    // Update password and clear reset token
    await this.prisma.user.update({
      where: { id: targetUser.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
        // Clear refresh token to force re-login
        refreshToken: null,
      },
    });

    // Send confirmation email
    await this.emailService.sendPasswordResetConfirmation(targetUser.email);

    return {
      message: 'Password has been successfully reset. You can now sign in with your new password.',
    };
  }
}
