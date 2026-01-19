import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { Bid } from '@prisma/client';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async sendAuctionOpenedNotification(auction: any) {
    // Send emails to all verified users
    const verifiedUsers = await this.prisma.user.findMany({
      where: {
        isKycVerified: true,
        status: 'ACTIVE',
      },
    });

    // Send in-app notifications
    const notifications = verifiedUsers.map(user => ({
      userId: user.id,
      title: 'New Auction Opened',
      message: `Auction for ${auction.security.name} is now open for bidding`,
      type: 'INFO',
      actionUrl: `/auctions/${auction.id}`,
    }));

    await this.prisma.notification.createMany({
      data: notifications,
    });

    // Send email notifications
    const auctionDeadline = new Date(auction.submissionDeadline).toLocaleString('en-GH', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Africa/Accra',
    });

    for (const user of verifiedUsers) {
      try {
        await this.emailService.sendNewAuctionEmail(
          user.email,
          user.firstName || 'Valued Customer',
          auction.security.name,
          auction.security.type,
          auctionDeadline,
          user.id,
        );
      } catch (error) {
        this.logger.error(`Failed to send auction email to ${user.email}:`, error);
      }
    }

    this.logger.log(`Sent auction opened notifications to ${verifiedUsers.length} users`);
  }

  async sendBidConfirmationNotification(bid: any) {
    // Create in-app notification
    await this.prisma.notification.create({
      data: {
        userId: bid.userId,
        title: 'Bid Confirmed',
        message: `Your ${bid.type} bid of ₵${bid.amount} for ${bid.auction.security.name} has been submitted`,
        type: 'SUCCESS',
        actionUrl: `/portfolio/bids/${bid.id}`,
      },
    });

    // Send email confirmation
    const user = await this.prisma.user.findUnique({
      where: { id: bid.userId },
    });

    if (user) {
      try {
        await this.emailService.sendBidConfirmationEmail(
          user.email,
          user.firstName || 'Valued Customer',
          bid.amount,
          bid.auction.security.name,
          bid.type,
          user.id,
        );
      } catch (error) {
        this.logger.error(`Failed to send bid confirmation email to ${user.email}:`, error);
      }
    }

    this.logger.log(`Sent bid confirmation to user ${bid.userId}`);
  }

  async sendBidWonNotification(bid: Bid, allocatedAmount: number, allocatedYield: number | null) {
    // Create in-app notification
    await this.prisma.notification.create({
      data: {
        userId: bid.userId,
        title: 'Bid Successful!',
        message: `Congratulations! Your bid was successful. Allocated amount: ₵${allocatedAmount} at ${allocatedYield}% yield`,
        type: 'SUCCESS',
        actionUrl: `/portfolio/bids/${bid.id}`,
      },
    });

    // Send email notification
    const user = await this.prisma.user.findUnique({
      where: { id: bid.userId },
    });

    // Get auction details for the email
    const auction = await this.prisma.auction.findUnique({
      where: { id: bid.auctionId },
      include: { security: true },
    });

    if (user && allocatedYield && auction) {
      try {
        await this.emailService.sendBidWonEmail(
          user.email,
          user.firstName || 'Valued Customer',
          auction.security.name,
          bid.amount,
          allocatedAmount,
          allocatedYield,
          user.id,
        );
      } catch (error) {
        this.logger.error(`Failed to send bid won email to ${user.email}:`, error);
      }
    }

    this.logger.log(`Sent bid won notification to user ${bid.userId}`);
  }

  async sendBidLostNotification(bid: Bid) {
    // Create in-app notification
    await this.prisma.notification.create({
      data: {
        userId: bid.userId,
        title: 'Bid Unsuccessful',
        message: `Your bid for ₵${bid.amount} was not successful. Try again in the next auction.`,
        type: 'WARNING',
        actionUrl: `/auctions`,
      },
    });

    // Send email notification
    const user = await this.prisma.user.findUnique({
      where: { id: bid.userId },
    });

    // Get auction details for the email
    const auction = await this.prisma.auction.findUnique({
      where: { id: bid.auctionId },
      include: { security: true },
    });

    if (user && auction) {
      try {
        await this.emailService.sendBidLostEmail(
          user.email,
          user.firstName || 'Valued Customer',
          auction.security.name,
          bid.amount,
          user.id,
        );
      } catch (error) {
        this.logger.error(`Failed to send bid lost email to ${user.email}:`, error);
      }
    }

    this.logger.log(`Sent bid lost notification to user ${bid.userId}`);
  }

  async sendPaymentConfirmationNotification(userId: string, amount: number, reference: string) {
    // Create in-app notification
    await this.prisma.notification.create({
      data: {
        userId,
        title: 'Payment Confirmed',
        message: `Your payment of ₵${amount} (Ref: ${reference}) has been confirmed`,
        type: 'SUCCESS',
        actionUrl: `/portfolio`,
      },
    });

    // Send email notification
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user) {
      try {
        await this.emailService.sendPaymentConfirmationEmail(
          user.email,
          user.firstName || 'Valued Customer',
          amount,
          reference,
          userId,
        );
      } catch (error) {
        this.logger.error(`Failed to send payment confirmation email to ${user.email}:`, error);
      }
    }

    this.logger.log(`Sent payment confirmation to user ${userId}`);
  }

  async sendMaturityNotification(userId: string, securityName: string, maturityDate: Date, amount: number) {
    // Create in-app notification
    await this.prisma.notification.create({
      data: {
        userId,
        title: 'Investment Maturity Reminder',
        message: `Your ${securityName} investment of ₵${amount} will mature on ${maturityDate.toDateString()}`,
        type: 'INFO',
        actionUrl: `/portfolio`,
      },
    });

    // Send email notification
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user) {
      try {
        await this.emailService.sendMaturityReminderEmail(
          user.email,
          user.firstName || 'Valued Customer',
          securityName,
          amount,
          maturityDate,
          userId,
        );
      } catch (error) {
        this.logger.error(`Failed to send maturity reminder email to ${user.email}:`, error);
      }
    }

    this.logger.log(`Sent maturity notification to user ${userId}`);
  }

  async sendKycStatusNotification(userId: string, status: string, rejectionReason?: string) {
    const title = status === 'VERIFIED' ? 'KYC Verified' : 'KYC Update';
    const message = status === 'VERIFIED' 
      ? 'Your KYC verification has been approved. You can now start trading!'
      : `Your KYC verification has been ${status.toLowerCase()}. ${rejectionReason || 'Please contact support for more information.'}`;

    // Create in-app notification
    await this.prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type: status === 'VERIFIED' ? 'SUCCESS' : 'WARNING',
        actionUrl: status === 'VERIFIED' ? '/securities' : '/kyc',
      },
    });

    // Send email notification
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user) {
      try {
        await this.emailService.sendKycStatusEmail(
          user.email,
          user.firstName || 'Valued Customer',
          status as 'VERIFIED' | 'REJECTED' | 'PENDING',
          rejectionReason,
          userId,
        );
      } catch (error) {
        this.logger.error(`Failed to send KYC status email to ${user.email}:`, error);
      }
    }

    this.logger.log(`Sent KYC status notification to user ${userId}`);
  }

  async getUserNotifications(userId: string, unreadOnly: boolean = false) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly && { isRead: false }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async markNotificationAsRead(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  async markAllNotificationsAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: { isRead: true },
    });
  }

  async deleteNotification(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    return this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  async getUnreadCount(userId: string) {
    return this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  }
}
