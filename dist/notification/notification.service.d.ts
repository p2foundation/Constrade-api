import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { Bid } from '@prisma/client';
export declare class NotificationService {
    private prisma;
    private emailService;
    private readonly logger;
    constructor(prisma: PrismaService, emailService: EmailService);
    sendAuctionOpenedNotification(auction: any): Promise<void>;
    sendBidConfirmationNotification(bid: any): Promise<void>;
    sendBidWonNotification(bid: Bid, allocatedAmount: number, allocatedYield: number | null): Promise<void>;
    sendBidLostNotification(bid: Bid): Promise<void>;
    sendPaymentConfirmationNotification(userId: string, amount: number, reference: string): Promise<void>;
    sendMaturityNotification(userId: string, securityName: string, maturityDate: Date, amount: number): Promise<void>;
    sendKycStatusNotification(userId: string, status: string, rejectionReason?: string): Promise<void>;
    getUserNotifications(userId: string, unreadOnly?: boolean): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        type: string;
        title: string;
        isRead: boolean;
        actionUrl: string | null;
    }[]>;
    markNotificationAsRead(notificationId: string, userId: string): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        type: string;
        title: string;
        isRead: boolean;
        actionUrl: string | null;
    }>;
    markAllNotificationsAsRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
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
    getUnreadCount(userId: string): Promise<number>;
}
