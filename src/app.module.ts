import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { AuctionModule } from './auction/auction.module';
import { SecuritiesModule } from './securities/securities.module';
import { KycModule } from './kyc/kyc.module';
import { PortfolioModule } from './portfolio/portfolio.module';
import { PaymentModule } from './payment/payment.module';
import { AdminModule } from './admin/admin.module';
import { BogModule } from './bog/bog.module';
import { NotificationModule } from './notification/notification.module';
import { BankAccountsModule } from './bank-accounts/bank-accounts.module';
import { TradingModule } from './trading/trading.module';
import { UsersModule } from './users/users.module';
import { HealthController } from './health/health.controller';
import { UserActivityModule } from './user-activity/user-activity.module';
import { SettlementModule } from './settlement/settlement.module';
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    CommonModule,
    AuthModule,
    AuctionModule,
    SecuritiesModule,
    KycModule,
    PortfolioModule,
    PaymentModule,
    AdminModule,
    BogModule,
    NotificationModule,
    BankAccountsModule,
    TradingModule,
    UsersModule,
    UserActivityModule,
    SettlementModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply correlation ID middleware to all routes
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
