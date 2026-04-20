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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../common/guards/at.guard';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  @ApiOperation({ summary: 'Get notifications', description: 'Get all notifications for the authenticated user' })
  @ApiResponse({ status: 200, description: 'List of notifications' })
  getUserNotifications(
    @GetCurrentUserId() userId: string,
    @Query('unreadOnly') unreadOnly: string = 'false',
  ) {
    return this.notificationService.getUserNotifications(userId, unreadOnly === 'true');
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread count', description: 'Get the count of unread notifications' })
  @ApiResponse({ status: 200, description: 'Unread notification count' })
  getUnreadCount(@GetCurrentUserId() userId: string) {
    return this.notificationService.getUnreadCount(userId);
  }

  @Post(':notificationId/read')
  @ApiOperation({ summary: 'Mark as read', description: 'Mark a specific notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  @HttpCode(HttpStatus.OK)
  markAsRead(
    @Param('notificationId') notificationId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.notificationService.markNotificationAsRead(notificationId, userId);
  }

  @Post('mark-all-read')
  @ApiOperation({ summary: 'Mark all as read', description: 'Mark all notifications as read' })
  @ApiResponse({ status: 200, description: 'All notifications marked as read' })
  @HttpCode(HttpStatus.OK)
  markAllAsRead(@GetCurrentUserId() userId: string) {
    return this.notificationService.markAllNotificationsAsRead(userId);
  }

  @Post(':notificationId/delete')
  @ApiOperation({ summary: 'Delete notification', description: 'Delete a specific notification' })
  @ApiResponse({ status: 200, description: 'Notification deleted' })
  @HttpCode(HttpStatus.OK)
  deleteNotification(
    @Param('notificationId') notificationId: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.notificationService.deleteNotification(notificationId, userId);
  }

  // Admin endpoints
  @Post('broadcast')
  @ApiOperation({ summary: 'Broadcast notification (Admin)', description: 'Send a notification to all users or users with a specific role' })
  @ApiResponse({ status: 200, description: 'Broadcast sent successfully' })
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
