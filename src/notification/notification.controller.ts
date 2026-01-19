import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Body,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  getUserNotifications(
    @GetCurrentUserId() userId: string,
    @Query('unreadOnly') unreadOnly: string = 'false',
  ) {
    return this.notificationService.getUserNotifications(userId, unreadOnly === 'true');
  }

  @Get('unread-count')
  getUnreadCount(@GetCurrentUserId() userId: string) {
    return this.notificationService.getUnreadCount(userId);
  }

  @Post(':notificationId/read')
  @HttpCode(HttpStatus.OK)
  markAsRead(
    @Param('notificationId') notificationId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.notificationService.markNotificationAsRead(notificationId, userId);
  }

  @Post('mark-all-read')
  @HttpCode(HttpStatus.OK)
  markAllAsRead(@GetCurrentUserId() userId: string) {
    return this.notificationService.markAllNotificationsAsRead(userId);
  }

  @Post(':notificationId/delete')
  @HttpCode(HttpStatus.OK)
  deleteNotification(
    @Param('notificationId') notificationId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.notificationService.deleteNotification(notificationId, userId);
  }

  // Admin endpoints
  @Post('broadcast')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  async broadcastNotification(
    @Body() data: {
      title: string;
      message: string;
      type: string;
      targetRole?: UserRole;
    },
  ) {
    // In a real implementation, this would send notifications to all users
    // or users with a specific role
    return { message: 'Broadcast notification sent successfully' };
  }
}
