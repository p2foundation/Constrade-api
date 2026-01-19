import { NotificationService } from './notification.service';
import { UserRole } from '@prisma/client';
export declare class NotificationController {
    private readonly notificationService;
    constructor(notificationService: NotificationService);
    getUserNotifications(userId: string, unreadOnly?: string): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        type: string;
        title: string;
        isRead: boolean;
        actionUrl: string | null;
    }[]>;
    getUnreadCount(userId: string): Promise<number>;
    markAsRead(notificationId: string, userId: string): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        type: string;
        title: string;
        isRead: boolean;
        actionUrl: string | null;
    }>;
    markAllAsRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    deleteNotification(notificationId: string, userId: string): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        type: string;
        title: string;
        isRead: boolean;
        actionUrl: string | null;
    }>;
    broadcastNotification(data: {
        title: string;
        message: string;
        type: string;
        targetRole?: UserRole;
    }): Promise<{
        message: string;
    }>;
}
