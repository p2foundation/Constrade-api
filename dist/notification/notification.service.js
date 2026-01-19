"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var NotificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
let NotificationService = NotificationService_1 = class NotificationService {
    prisma;
    emailService;
    logger = new common_1.Logger(NotificationService_1.name);
    constructor(prisma, emailService) {
        this.prisma = prisma;
        this.emailService = emailService;
    }
    async sendAuctionOpenedNotification(auction) {
        const verifiedUsers = await this.prisma.user.findMany({
            where: {
                isKycVerified: true,
                status: 'ACTIVE',
            },
        });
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
                await this.emailService.sendNewAuctionEmail(user.email, user.firstName || 'Valued Customer', auction.security.name, auction.security.type, auctionDeadline, user.id);
            }
            catch (error) {
                this.logger.error(`Failed to send auction email to ${user.email}:`, error);
            }
        }
        this.logger.log(`Sent auction opened notifications to ${verifiedUsers.length} users`);
    }
    async sendBidConfirmationNotification(bid) {
        await this.prisma.notification.create({
            data: {
                userId: bid.userId,
                title: 'Bid Confirmed',
                message: `Your ${bid.type} bid of ₵${bid.amount} for ${bid.auction.security.name} has been submitted`,
                type: 'SUCCESS',
                actionUrl: `/portfolio/bids/${bid.id}`,
            },
        });
        const user = await this.prisma.user.findUnique({
            where: { id: bid.userId },
        });
        if (user) {
            try {
                await this.emailService.sendBidConfirmationEmail(user.email, user.firstName || 'Valued Customer', bid.amount, bid.auction.security.name, bid.type, user.id);
            }
            catch (error) {
                this.logger.error(`Failed to send bid confirmation email to ${user.email}:`, error);
            }
        }
        this.logger.log(`Sent bid confirmation to user ${bid.userId}`);
    }
    async sendBidWonNotification(bid, allocatedAmount, allocatedYield) {
        await this.prisma.notification.create({
            data: {
                userId: bid.userId,
                title: 'Bid Successful!',
                message: `Congratulations! Your bid was successful. Allocated amount: ₵${allocatedAmount} at ${allocatedYield}% yield`,
                type: 'SUCCESS',
                actionUrl: `/portfolio/bids/${bid.id}`,
            },
        });
        const user = await this.prisma.user.findUnique({
            where: { id: bid.userId },
        });
        const auction = await this.prisma.auction.findUnique({
            where: { id: bid.auctionId },
            include: { security: true },
        });
        if (user && allocatedYield && auction) {
            try {
                await this.emailService.sendBidWonEmail(user.email, user.firstName || 'Valued Customer', auction.security.name, bid.amount, allocatedAmount, allocatedYield, user.id);
            }
            catch (error) {
                this.logger.error(`Failed to send bid won email to ${user.email}:`, error);
            }
        }
        this.logger.log(`Sent bid won notification to user ${bid.userId}`);
    }
    async sendBidLostNotification(bid) {
        await this.prisma.notification.create({
            data: {
                userId: bid.userId,
                title: 'Bid Unsuccessful',
                message: `Your bid for ₵${bid.amount} was not successful. Try again in the next auction.`,
                type: 'WARNING',
                actionUrl: `/auctions`,
            },
        });
        const user = await this.prisma.user.findUnique({
            where: { id: bid.userId },
        });
        const auction = await this.prisma.auction.findUnique({
            where: { id: bid.auctionId },
            include: { security: true },
        });
        if (user && auction) {
            try {
                await this.emailService.sendBidLostEmail(user.email, user.firstName || 'Valued Customer', auction.security.name, bid.amount, user.id);
            }
            catch (error) {
                this.logger.error(`Failed to send bid lost email to ${user.email}:`, error);
            }
        }
        this.logger.log(`Sent bid lost notification to user ${bid.userId}`);
    }
    async sendPaymentConfirmationNotification(userId, amount, reference) {
        await this.prisma.notification.create({
            data: {
                userId,
                title: 'Payment Confirmed',
                message: `Your payment of ₵${amount} (Ref: ${reference}) has been confirmed`,
                type: 'SUCCESS',
                actionUrl: `/portfolio`,
            },
        });
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (user) {
            try {
                await this.emailService.sendPaymentConfirmationEmail(user.email, user.firstName || 'Valued Customer', amount, reference, userId);
            }
            catch (error) {
                this.logger.error(`Failed to send payment confirmation email to ${user.email}:`, error);
            }
        }
        this.logger.log(`Sent payment confirmation to user ${userId}`);
    }
    async sendMaturityNotification(userId, securityName, maturityDate, amount) {
        await this.prisma.notification.create({
            data: {
                userId,
                title: 'Investment Maturity Reminder',
                message: `Your ${securityName} investment of ₵${amount} will mature on ${maturityDate.toDateString()}`,
                type: 'INFO',
                actionUrl: `/portfolio`,
            },
        });
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (user) {
            try {
                await this.emailService.sendMaturityReminderEmail(user.email, user.firstName || 'Valued Customer', securityName, amount, maturityDate, userId);
            }
            catch (error) {
                this.logger.error(`Failed to send maturity reminder email to ${user.email}:`, error);
            }
        }
        this.logger.log(`Sent maturity notification to user ${userId}`);
    }
    async sendKycStatusNotification(userId, status, rejectionReason) {
        const title = status === 'VERIFIED' ? 'KYC Verified' : 'KYC Update';
        const message = status === 'VERIFIED'
            ? 'Your KYC verification has been approved. You can now start trading!'
            : `Your KYC verification has been ${status.toLowerCase()}. ${rejectionReason || 'Please contact support for more information.'}`;
        await this.prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type: status === 'VERIFIED' ? 'SUCCESS' : 'WARNING',
                actionUrl: status === 'VERIFIED' ? '/securities' : '/kyc',
            },
        });
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (user) {
            try {
                await this.emailService.sendKycStatusEmail(user.email, user.firstName || 'Valued Customer', status, rejectionReason, userId);
            }
            catch (error) {
                this.logger.error(`Failed to send KYC status email to ${user.email}:`, error);
            }
        }
        this.logger.log(`Sent KYC status notification to user ${userId}`);
    }
    async getUserNotifications(userId, unreadOnly = false) {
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
    async markNotificationAsRead(notificationId, userId) {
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
    async markAllNotificationsAsRead(userId) {
        return this.prisma.notification.updateMany({
            where: {
                userId,
                isRead: false,
            },
            data: { isRead: true },
        });
    }
    async deleteNotification(notificationId, userId) {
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
    async getUnreadCount(userId) {
        return this.prisma.notification.count({
            where: {
                userId,
                isRead: false,
            },
        });
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = NotificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], NotificationService);
//# sourceMappingURL=notification.service.js.map