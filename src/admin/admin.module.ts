import { Module, forwardRef } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PrismaModule } from '../prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { AdminAnalyticsController } from './analytics.controller';
import { AdminReportsController } from './reports.controller';
import { AdminKycController } from './admin-kyc.controller';
import { AdminTradingController, AdminTradingTestController } from './trading.controller';
import { UserActivityController } from './user-activity.controller';
import { ReportsService } from './reports.service';
import { CsdFileService } from './csd-file.service';
import { SftpService } from './sftp.service';
import { AdminKycService } from './admin-kyc.service';
import { TradingStatsService } from './trading-stats.service';
import { NotificationModule } from '../notification/notification.module';
import { AuthModule } from '../auth/auth.module';
import { UserActivityModule } from '../user-activity/user-activity.module';
import { BogModule } from '../bog/bog.module';

@Module({
  imports: [PrismaModule, ConfigModule, NotificationModule, AuthModule, UserActivityModule, forwardRef(() => BogModule)],
  controllers: [AdminController, AdminAnalyticsController, AdminReportsController, AdminKycController, AdminTradingController, AdminTradingTestController, UserActivityController],
  providers: [AdminService, ReportsService, CsdFileService, SftpService, AdminKycService, TradingStatsService],
  exports: [AdminService, CsdFileService, SftpService, AdminKycService, TradingStatsService],
})
export class AdminModule {}
