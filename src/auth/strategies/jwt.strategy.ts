import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    console.log('🔍 JWT Strategy Debug:');
    console.log('JWT Payload:', payload);
    
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    console.log('Database user found:', !!user);
    console.log('User status:', user?.status);
    console.log('User role:', user?.role);

    if (!user) {
      console.log('❌ User not found in database');
      throw new UnauthorizedException('User not found');
    }

    if (user.status !== 'ACTIVE') {
      console.log('❌ User account not active');
      throw new UnauthorizedException('Account is not active');
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, refreshToken, ...result } = user;
    console.log('✅ JWT Strategy returning user:', result.email, result.role);
    return result;
  }
}
