import { Module } from '@nestjs/common';
import { BogService } from './bog.service';
import { BogController } from './bog.controller';
import { BogApiService } from './bog-api.service';
import { BogComplianceService } from './bog-compliance.service';
import { PrismaModule } from '../prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { NotificationModule } from '../notification/notification.module';
import { CommonModule } from '../common/common.module';
import { ContractsModule } from '../admin/contracts/contracts.module';

@Module({
  imports: [PrismaModule, ConfigModule, NotificationModule, CommonModule, ContractsModule],
  controllers: [BogController],
  providers: [BogService, BogApiService, BogComplianceService],
  exports: [BogService, BogApiService, BogComplianceService],
})
export class BogModule {}
