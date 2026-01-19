import { Module } from '@nestjs/common';
import { UserActivityService } from './user-activity.service';
import { ActivityTrackingMiddleware } from './activity-tracking.middleware';

@Module({
  providers: [UserActivityService],
  exports: [UserActivityService],
})
export class UserActivityModule {
  configure(consumer: any) {
    consumer
      .apply(ActivityTrackingMiddleware)
      .forRoutes('*');
  }
}
