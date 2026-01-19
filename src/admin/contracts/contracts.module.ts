import { Module } from '@nestjs/common';
import { ContractsService } from './contracts.service';
import { ContractsController } from './contracts.controller';
import { UserContractsController } from '../../contracts/contracts.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { EmailModule } from '../../email/email.module';

@Module({
  imports: [PrismaModule, EmailModule],
  controllers: [ContractsController, UserContractsController],
  providers: [ContractsService],
  exports: [ContractsService],
})
export class ContractsModule {}
