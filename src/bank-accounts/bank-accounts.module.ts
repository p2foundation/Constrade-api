import { Module } from '@nestjs/common';
import { BankAccountService } from './bank-accounts.service';
import { BankAccountController } from './bank-accounts.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BankAccountController],
  providers: [BankAccountService],
  exports: [BankAccountService],
})
export class BankAccountsModule {}
