import { Module, Global } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditService } from './services/audit.service';
import { WinstonLoggerService } from './services/winston-logger.service';

@Global()
@Module({
  imports: [PrismaModule],
  providers: [
    AuditService,
    {
      provide: WinstonLoggerService,
      useFactory: () => new WinstonLoggerService('Application'),
    },
  ],
  exports: [AuditService, WinstonLoggerService],
})
export class CommonModule {}

