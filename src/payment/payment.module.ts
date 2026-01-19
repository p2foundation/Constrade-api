import { Module, forwardRef } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { PaymentVerificationService } from './payment-verification.service';
import { PaymentVerificationController } from './payment-verification.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationModule } from '../notification/notification.module';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [PrismaModule, NotificationModule, CommonModule],
  controllers: [PaymentController, PaymentVerificationController],
  providers: [PaymentService, PaymentVerificationService],
  exports: [PaymentService, PaymentVerificationService],
})
export class PaymentModule {}
