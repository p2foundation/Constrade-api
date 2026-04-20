import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

interface EmailLogData {
  userId?: string;
  to: string;
  subject: string;
  template: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  errorMessage?: string;
  messageId?: string;
}

interface EmailTemplate {
  firstName: string;
  lastName?: string;
  email?: string;
  resetUrl?: string;
  verificationUrl?: string;
  bidAmount?: number;
  securityName?: string;
  allocatedAmount?: number;
  allocatedYield?: number;
  maturityDate?: string;
  actionUrl?: string;
  rejectionReason?: string;
  reference?: string;
  amount?: number;
  auctionType?: string;
  submissionDeadline?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter;

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('SMTP_HOST'),
      port: parseInt(this.config.get<string>('SMTP_PORT') || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.config.get<string>('SMTP_USER'),
        pass: this.config.get<string>('SMTP_PASS'),
      },
      tls: {
        rejectUnauthorized: false, // for development
      },
    });
  }

  private async logEmail(data: EmailLogData) {
    try {
      await this.prisma.emailLog.create({
        data: {
          userId: data.userId,
          to: data.to,
          subject: data.subject,
          template: data.template,
          status: data.status,
          errorMessage: data.errorMessage,
          messageId: data.messageId,
          sentAt: data.status === 'SENT' ? new Date() : null,
        },
      });
    } catch (error) {
      this.logger.error('Failed to log email:', error);
    }
  }

  private async sendEmail(
    to: string,
    subject: string,
    html: string,
    template: string,
    userId?: string,
  ): Promise<boolean> {
    try {
      const from = this.config.get<string>('SMTP_FROM');
      
      const info = await this.transporter.sendMail({
        from,
        to,
        subject,
        html,
        priority: 'high',
        headers: {
          'X-Mailer': 'Constant Treasury Platform',
          'X-Priority': '1',
        },
      });

      await this.logEmail({
        userId,
        to,
        subject,
        template,
        status: 'SENT',
        messageId: info.messageId,
      });

      this.logger.log(`Email sent successfully to ${to}, Message ID: ${info.messageId}`);
      return true;
    } catch (error) {
      await this.logEmail({
        userId,
        to,
        subject,
        template,
        status: 'FAILED',
        errorMessage: error.message,
      });

      this.logger.error(`Failed to send email to ${to}:`, error);
      return false;
    }
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 2,
    }).format(amount);
  }

  private formatDate(date: Date): string {
    return date.toLocaleDateString('en-GH', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Africa/Accra',
    });
  }

  private formatTime(date: Date): string {
    return date.toLocaleTimeString('en-GH', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Africa/Accra',
    });
  }

  private getBaseTemplate(title: string, content: string): string {
    const currentYear = new Date().getFullYear();
    const currentDateTime = this.formatDate(new Date()) + ' at ' + this.formatTime(new Date());
    
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="format-detection" content="telephone=no">
        <title>${title}</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4;">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="padding: 20px 0;">
              <table role="presentation" width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">Constant Treasury</h1>
                    <p style="color: rgba(255, 255, 255, 0.9); margin: 8px 0 0 0; font-size: 16px;">Powered by Constant Capital Ghana</p>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px; background-color: #ffffff;">
                    ${content}
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 30px; border-top: 1px solid #e2e8f0;">
                    <div style="text-align: center;">
                      <p style="color: #64748b; font-size: 14px; margin: 0 0 16px 0;">
                        <strong>Important Notice:</strong> This email contains confidential information intended only for the recipient. If you received this email in error, please notify us immediately and delete it.
                      </p>
                      <p style="color: #64748b; font-size: 12px; margin: 0 0 8px 0;">
                        <strong>Regulatory Disclaimer:</strong> Constant Treasury is a platform of Constant Capital Ghana, licensed by the Securities and Exchange Commission (SEC) Ghana and regulated by the Bank of Ghana (BoG). Investments in government securities carry risks. Please read our terms and conditions carefully.
                      </p>
                      <p style="color: #94a3b8; font-size: 11px; margin: 16px 0 0 0;">
                        Sent on ${currentDateTime} (GMT) | Reference: CT-${Date.now()}
                      </p>
                      <p style="color: #94a3b8; font-size: 11px; margin: 8px 0 0 0;">
                        © ${currentYear} Constant Treasury. All rights reserved.<br>
                        Powered by <a href="https://constantcap.com.gh" style="color: #f97316; text-decoration: none; font-weight: 600;">Constant Capital Ghana</a> | 
                        <a href="https://constantcap.com.gh/privacy" style="color: #64748b; text-decoration: none;">Privacy Policy</a> | 
                        <a href="https://constantcap.com.gh/terms" style="color: #64748b; text-decoration: none;">Terms of Service</a>
                      </p>
                    </div>
                  </td>
                </tr>
                
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetToken: string, userId?: string): Promise<boolean> {
    const resetUrl = `${this.config.get('FRONTEND_URL')}/reset-password?token=${resetToken}`;
    
    const content = `
      <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Reset Your Password</h2>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        You recently requested to reset your password for your Constant Treasury account.
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Click the button below to reset your password:
      </p>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${resetUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              Reset Password
            </a>
          </td>
        </tr>
      </table>
      
      <p style="color: #6b7280; font-size: 14px; margin: 24px 0 8px 0;">Or copy and paste this link into your browser:</p>
      <p style="color: #3b82f6; font-size: 13px; word-break: break-all; background: #f1f5f9; padding: 12px; border-radius: 6px; margin: 0 0 24px 0;">${resetUrl}</p>
      
      <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #92400e; margin: 0; font-size: 14px; font-weight: 500;">
          ⏰ This link will expire in 1 hour for security reasons.
        </p>
      </div>
      
      <p style="color: #6b7280; font-size: 14px; margin: 24px 0 0 0;">
        If you didn't request this password reset, please ignore this email or contact support if you have concerns.
      </p>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Reset Your Constant Treasury Password', content);
    return this.sendEmail(email, 'Reset Your Constant Treasury Password', html, 'PASSWORD_RESET', userId);
  }

  /**
   * Send password reset confirmation email
   */
  async sendPasswordResetConfirmation(email: string, userId?: string): Promise<boolean> {
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">✅</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Password Reset Successful</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        This email confirms that your Constant Treasury password has been successfully reset.
      </p>
      
      <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #92400e; margin: 0; font-size: 14px; font-weight: 500;">
          ⚠️ If you did not make this change, please contact our support team immediately at <a href="mailto:support@constantcap.com.gh" style="color: #f59e0b;">support@constantcap.com.gh</a>
        </p>
      </div>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Password Reset Successful', content);
    return this.sendEmail(email, 'Your Constant Treasury Password Has Been Reset', html, 'PASSWORD_RESET_CONFIRMATION', userId);
  }

  /**
   * Send email verification email
   */
  async sendEmailVerification(email: string, verificationToken: string, firstName: string, userId?: string): Promise<boolean> {
    const verificationUrl = `${this.config.get('FRONTEND_URL')}/verify-email?token=${verificationToken}`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dbeafe; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">📧</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Verify Your Email Address</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Thank you for registering with Constant Treasury! To complete your registration and start trading government securities, please verify your email address.
      </p>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${verificationUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              Verify Email Address
            </a>
          </td>
        </tr>
      </table>
      
      <p style="color: #6b7280; font-size: 14px; margin: 24px 0 8px 0;">Or copy and paste this link into your browser:</p>
      <p style="color: #3b82f6; font-size: 13px; word-break: break-all; background: #f1f5f9; padding: 12px; border-radius: 6px; margin: 0 0 24px 0;">${verificationUrl}</p>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          📋 Next Steps: After verification, you'll need to complete KYC verification to start trading.
        </p>
      </div>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Verify Your Email Address', content);
    return this.sendEmail(email, 'Verify Your Constant Treasury Email', html, 'EMAIL_VERIFICATION', userId);
  }

  /**
   * Send welcome email after registration
   */
  async sendWelcomeEmail(email: string, firstName: string, userId?: string): Promise<boolean> {
    const loginUrl = `${this.config.get('FRONTEND_URL')}/login`;
    const kycUrl = `${this.config.get('FRONTEND_URL')}/kyc`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #fef3c7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">🎉</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Welcome to Constant Treasury!</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Welcome to <strong>Constant Treasury</strong> - Ghana's premier digital platform for government securities trading! We're excited to have you join our community of smart investors.
      </p>
      
      <div style="background: #f8fafc; border-radius: 8px; padding: 24px; margin: 24px 0; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">What's Next?</h3>
        
        <div style="margin-bottom: 20px;">
          <div style="display: flex; align-items: flex-start; margin-bottom: 16px;">
            <div style="background: #f97316; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; margin-right: 12px; flex-shrink: 0;">1</div>
            <div>
              <h4 style="color: #1f2937; margin: 0 0 4px 0; font-size: 16px; font-weight: 600;">Complete KYC Verification</h4>
              <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">Verify your identity to unlock full trading capabilities</p>
            </div>
          </div>
          
          <div style="display: flex; align-items: flex-start; margin-bottom: 16px;">
            <div style="background: #f97316; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; margin-right: 12px; flex-shrink: 0;">2</div>
            <div>
              <h4 style="color: #1f2937; margin: 0 0 4px 0; font-size: 16px; font-weight: 600;">Fund Your Account</h4>
              <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">Add funds via bank transfer or mobile money</p>
            </div>
          </div>
          
          <div style="display: flex; align-items: flex-start;">
            <div style="background: #f97316; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; margin-right: 12px; flex-shrink: 0;">3</div>
            <div>
              <h4 style="color: #1f2937; margin: 0 0 4px 0; font-size: 16px; font-weight: 600;">Start Trading</h4>
              <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">Invest in T-Bills, Bonds, and other government securities</p>
            </div>
          </div>
        </div>
        
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="padding: 16px 0 0 0;">
              <a href="${kycUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600; font-size: 14px;">
                Complete KYC Now
              </a>
            </td>
          </tr>
        </table>
      </div>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          💡 <strong>Did you know?</strong> Ghana's government securities offer competitive returns and are backed by the full faith and credit of the Republic of Ghana.
        </p>
      </div>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Welcome to Constant Treasury!', content);
    return this.sendEmail(email, 'Welcome to Constant Treasury!', html, 'WELCOME_EMAIL', userId);
  }

  /**
   * Send account pending approval email
   */
  async sendAccountPendingEmail(email: string, firstName: string, userId?: string): Promise<boolean> {
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #fef3c7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">⏳</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Account Registration Received</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Thank you for registering with <strong>Constant Treasury</strong>! Your account has been successfully created and is currently pending administrative approval.
      </p>
      
      <div style="background: #f8fafc; border-radius: 8px; padding: 24px; margin: 24px 0; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">What Happens Next?</h3>
        
        <div style="margin-bottom: 20px;">
          <div style="display: flex; align-items: flex-start; margin-bottom: 16px;">
            <div style="background: #f97316; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; margin-right: 12px; flex-shrink: 0;">1</div>
            <div>
              <h4 style="color: #1f2937; margin: 0 0 4px 0; font-size: 16px; font-weight: 600;">Administrative Review</h4>
              <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">Our team will review your application within 1-2 business days</p>
            </div>
          </div>
          
          <div style="display: flex; align-items: flex-start; margin-bottom: 16px;">
            <div style="background: #f97316; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; margin-right: 12px; flex-shrink: 0;">2</div>
            <div>
              <h4 style="color: #1f2937; margin: 0 0 4px 0; font-size: 16px; font-weight: 600;">Approval Notification</h4>
              <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">You'll receive an email once your account is approved</p>
            </div>
          </div>
          
          <div style="display: flex; align-items: flex-start;">
            <div style="background: #f97316; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; margin-right: 12px; flex-shrink: 0;">3</div>
            <div>
              <h4 style="color: #1f2937; margin: 0 0 4px 0; font-size: 16px; font-weight: 600;">Start Trading</h4>
              <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">Log in and complete KYC verification to begin trading</p>
            </div>
          </div>
        </div>
      </div>
      
      <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 16px; margin: 24px 0;">
        <p style="color: #92400e; margin: 0; font-size: 14px; font-weight: 500;">
          ⏱️ <strong>Processing Time:</strong> Account approval typically takes 1-2 business days. For institutional accounts, additional verification may be required.
        </p>
      </div>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          📋 <strong>Important:</strong> You cannot access the platform until your account is approved. You will receive login instructions via email once approval is complete.
        </p>
      </div>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Account Registration Received - Constant Treasury', content);
    return this.sendEmail(email, 'Account Registration Received - Constant Treasury', html, 'ACCOUNT_PENDING', userId);
  }

  /**
   * Send account approval email
   */
  async sendAccountApprovedEmail(email: string, firstName: string, userId?: string): Promise<boolean> {
    const loginUrl = `${this.config.get('FRONTEND_URL')}/login`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">✅</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Account Approved!</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Great news! Your Constant Treasury account has been <strong>successfully approved</strong>. You can now access the platform and start your investment journey.
      </p>
      
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin: 24px 0;">
        <h3 style="color: #166534; margin: 0 0 12px 0; font-size: 18px; font-weight: 600;">🎉 You Can Now:</h3>
        <ul style="color: #166534; margin: 0; padding-left: 20px; font-size: 15px; line-height: 1.6;">
          <li>Log in to your account dashboard</li>
          <li>Complete KYC verification for full trading access</li>
          <li>View available government securities</li>
          <li>Participate in Treasury auctions</li>
        </ul>
      </div>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${loginUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              Log In to Your Account
            </a>
          </td>
        </tr>
      </table>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          📋 <strong>Next Steps:</strong> After logging in, complete your KYC verification to unlock full trading capabilities and start investing in Ghana's government securities.
        </p>
      </div>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Account Approved - Start Trading!', content);
    return this.sendEmail(email, 'Account Approved - Start Trading!', html, 'ACCOUNT_APPROVED', userId);
  }

  /**
   * Send KYC status notification
   */
  async sendKycStatusEmail(email: string, firstName: string, status: 'VERIFIED' | 'REJECTED' | 'PENDING', rejectionReason?: string, userId?: string): Promise<boolean> {
    const dashboardUrl = `${this.config.get('FRONTEND_URL')}/dashboard`;
    const kycUrl = `${this.config.get('FRONTEND_URL')}/kyc`;
    
    let content = '';
    let subject = '';
    
    if (status === 'VERIFIED') {
      subject = 'KYC Verification Approved - Start Trading!';
      content = `
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="width: 80px; height: 80px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
            <span style="font-size: 40px;">✅</span>
          </div>
          <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">KYC Verification Approved!</h2>
        </div>
        
        <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
          Congratulations ${firstName}!
        </p>
        
        <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
          Your KYC verification has been <strong>successfully approved</strong>. You now have full access to trade government securities on Constant Treasury.
        </p>
        
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin: 24px 0;">
          <h3 style="color: #166534; margin: 0 0 12px 0; font-size: 18px; font-weight: 600;">🎉 You Can Now:</h3>
          <ul style="color: #166534; margin: 0; padding-left: 20px; font-size: 15px; line-height: 1.6;">
            <li>Participate in BoG Treasury auctions</li>
            <li>Trade on the secondary market</li>
            <li>Access real-time market data</li>
            <li>Enjoy preferential institutional rates</li>
          </ul>
        </div>
        
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="padding: 20px 0;">
              <a href="${dashboardUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
                Start Trading Now
              </a>
            </td>
          </tr>
        </table>
      `;
    } else if (status === 'REJECTED') {
      subject = 'KYC Verification Update';
      content = `
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="width: 80px; height: 80px; background: #fee2e2; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
            <span style="font-size: 40px;">❌</span>
          </div>
          <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">KYC Verification Requires Attention</h2>
        </div>
        
        <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
          Dear ${firstName},
        </p>
        
        <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
          Your KYC verification could not be completed at this time.
        </p>
        
        ${rejectionReason ? `
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 24px 0;">
          <h4 style="color: #991b1b; margin: 0 0 8px 0; font-size: 16px; font-weight: 600;">Reason:</h4>
          <p style="color: #7f1d1d; margin: 0; font-size: 14px; line-height: 1.5;">${rejectionReason}</p>
        </div>
        ` : ''}
        
        <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
          Please update your information and resubmit your KYC application.
        </p>
        
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="padding: 20px 0;">
              <a href="${kycUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
                Update KYC Information
              </a>
            </td>
          </tr>
        </table>
      `;
    } else {
      subject = 'KYC Verification Received';
      content = `
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="width: 80px; height: 80px; background: #fef3c7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
            <span style="font-size: 40px;">⏳</span>
          </div>
          <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">KYC Verification Received</h2>
        </div>
        
        <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
          Dear ${firstName},
        </p>
        
        <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
          Thank you for submitting your KYC application. Our compliance team is currently reviewing your documents.
        </p>
        
        <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 16px; margin: 24px 0;">
          <p style="color: #92400e; margin: 0; font-size: 14px; font-weight: 500;">
            ⏱️ <strong>Processing Time:</strong> KYC verification typically takes 1-2 business days. You'll receive an email once the review is complete.
          </p>
        </div>
      `;
    }
    
    content += `
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate(subject, content);
    return this.sendEmail(email, subject, html, 'KYC_STATUS', userId);
  }

  /**
   * Send bid confirmation email
   */
  async sendBidConfirmationEmail(email: string, firstName: string, bidAmount: number, securityName: string, bidType: string, userId?: string): Promise<boolean> {
    const portfolioUrl = `${this.config.get('FRONTEND_URL')}/portfolio`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dbeafe; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">📋</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Bid Confirmed!</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Your bid has been <strong>successfully submitted</strong> for the ${securityName} auction.
      </p>
      
      <div style="background: #f8fafc; border-radius: 8px; padding: 24px; margin: 24px 0; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Bid Details</h3>
        
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Security:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${securityName}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Bid Amount:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${this.formatCurrency(bidAmount)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Bid Type:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${bidType}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <span style="color: #6b7280; font-size: 14px;">Status:</span>
            </td>
            <td style="padding: 8px 0; text-align: right;">
              <span style="color: #059669; font-size: 14px; font-weight: 600;">Submitted</span>
            </td>
          </tr>
        </table>
      </div>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          📅 <strong>Next Steps:</strong> You'll receive an email after the auction results are announced. Results are typically published within 24 hours of auction closing.
        </p>
      </div>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${portfolioUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              View Your Portfolio
            </a>
          </td>
        </tr>
      </table>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Bid Confirmation', content);
    return this.sendEmail(email, 'Bid Confirmation - Constant Treasury', html, 'BID_CONFIRMATION', userId);
  }

  /**
   * Send auction result notification - successful bid
   */
  async sendBidWonEmail(email: string, firstName: string, securityName: string, bidAmount: number, allocatedAmount: number, allocatedYield: number, userId?: string): Promise<boolean> {
    const portfolioUrl = `${this.config.get('FRONTEND_URL')}/portfolio`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">🎉</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Congratulations! Your Bid Was Successful</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Great news! Your bid in the ${securityName} auction was <strong>successful</strong>. You have been allocated securities at a competitive rate.
      </p>
      
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 24px; margin: 24px 0;">
        <h3 style="color: #166534; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Allocation Details</h3>
        
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0;">
              <span style="color: #166534; font-size: 14px;">Security:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${securityName}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0;">
              <span style="color: #166534; font-size: 14px;">Your Bid:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${this.formatCurrency(bidAmount)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0;">
              <span style="color: #166534; font-size: 14px;">Allocated Amount:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${this.formatCurrency(allocatedAmount)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <span style="color: #166534; font-size: 14px;">Yield Rate:</span>
            </td>
            <td style="padding: 8px 0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${allocatedYield.toFixed(2)}%</span>
            </td>
          </tr>
        </table>
      </div>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          💰 <strong>Settlement:</strong> Your securities will be settled and added to your portfolio within 2 business days. You'll receive a confirmation email once settlement is complete.
        </p>
      </div>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${portfolioUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              View Your Portfolio
            </a>
          </td>
        </tr>
      </table>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Bid Successful - Constant Treasury', content);
    return this.sendEmail(email, '🎉 Bid Successful - Constant Treasury', html, 'BID_WON', userId);
  }

  /**
   * Send auction result notification - unsuccessful bid
   */
  async sendBidLostEmail(email: string, firstName: string, securityName: string, bidAmount: number, userId?: string): Promise<boolean> {
    const auctionsUrl = `${this.config.get('FRONTEND_URL')}/securities`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #fef3c7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">📊</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Auction Results Available</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        The results for the ${securityName} auction have been announced. Unfortunately, your bid of ${this.formatCurrency(bidAmount)} was not successful this time.
      </p>
      
      <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 16px; margin: 24px 0;">
        <p style="color: #92400e; margin: 0; font-size: 14px; font-weight: 500;">
          💡 <strong>Don't worry!</strong> Government securities auctions are competitive. Your funds will be available for the next auction opportunity.
        </p>
      </div>
      
      <div style="background: #f8fafc; border-radius: 8px; padding: 20px; margin: 24px 0; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin: 0 0 12px 0; font-size: 16px; font-weight: 600;">Why this happens:</h3>
        <ul style="color: #4b5563; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.6;">
          <li>Competitive bids are accepted from lowest to highest yield until the auction amount is filled</li>
          <li>Your bid yield may have been higher than the accepted cutoff</li>
          <li>Auction demand was particularly high for this security</li>
        </ul>
      </div>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${auctionsUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              View Upcoming Auctions
            </a>
          </td>
        </tr>
      </table>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Auction Result - Constant Treasury', content);
    return this.sendEmail(email, 'Auction Results Available - Constant Treasury', html, 'BID_LOST', userId);
  }

  /**
   * Send new auction notification
   */
  async sendNewAuctionEmail(email: string, firstName: string, securityName: string, auctionType: string, submissionDeadline: string, userId?: string): Promise<boolean> {
    const auctionUrl = `${this.config.get('FRONTEND_URL')}/securities`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #f3e8ff; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">🏦</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">New Treasury Auction Available</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        A new <strong>${securityName}</strong> auction is now open for bidding. This is your opportunity to invest in Ghana government securities at competitive rates.
      </p>
      
      <div style="background: #f8fafc; border-radius: 8px; padding: 24px; margin: 24px 0; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Auction Details</h3>
        
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Security:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${securityName}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Type:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${auctionType}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <span style="color: #6b7280; font-size: 14px;">Submission Deadline:</span>
            </td>
            <td style="padding: 8px 0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600; color: #dc2626;">${submissionDeadline}</span>
            </td>
          </tr>
        </table>
      </div>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          ⏰ <strong>Act Fast:</strong> Auction submissions close promptly at the deadline. Late submissions cannot be accepted.
        </p>
      </div>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${auctionUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              Place Your Bid Now
            </a>
          </td>
        </tr>
      </table>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('New Treasury Auction', content);
    return this.sendEmail(email, '🏦 New Treasury Auction - Constant Treasury', html, 'NEW_AUCTION', userId);
  }

  /**
   * Send payment confirmation email
   */
  async sendPaymentConfirmationEmail(email: string, firstName: string, amount: number, reference: string, userId?: string): Promise<boolean> {
    const portfolioUrl = `${this.config.get('FRONTEND_URL')}/portfolio`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">💰</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Payment Confirmed</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Your payment has been <strong>successfully received</strong> and your account has been credited.
      </p>
      
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 24px; margin: 24px 0;">
        <h3 style="color: #166534; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Payment Details</h3>
        
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0;">
              <span style="color: #166534; font-size: 14px;">Amount:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${this.formatCurrency(amount)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0;">
              <span style="color: #166534; font-size: 14px;">Reference:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${reference}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <span style="color: #166534; font-size: 14px;">Status:</span>
            </td>
            <td style="padding: 8px 0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">Confirmed</span>
            </td>
          </tr>
        </table>
      </div>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          🎯 <strong>Ready to Invest:</strong> Your funds are now available for bidding in upcoming treasury auctions.
        </p>
      </div>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${portfolioUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              View Your Portfolio
            </a>
          </td>
        </tr>
      </table>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Payment Confirmation', content);
    return this.sendEmail(email, 'Payment Confirmation - Constant Treasury', html, 'PAYMENT_CONFIRMATION', userId);
  }

  /**
   * Send investment maturity reminder
   */
  async sendMaturityReminderEmail(email: string, firstName: string, securityName: string, maturityAmount: number, maturityDate: Date, userId?: string): Promise<boolean> {
    const portfolioUrl = `${this.config.get('FRONTEND_URL')}/portfolio`;
    const reinvestUrl = `${this.config.get('FRONTEND_URL')}/securities`;
    
    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #fef3c7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">📅</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Investment Maturity Reminder</h2>
      </div>
      
      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>
      
      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Your <strong>${securityName}</strong> investment is approaching maturity. This is a friendly reminder to help you plan your next steps.
      </p>
      
      <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 24px; margin: 24px 0;">
        <h3 style="color: #92400e; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Maturity Details</h3>
        
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #fde68a;">
              <span style="color: #92400e; font-size: 14px;">Security:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #fde68a; text-align: right;">
              <span style="color: #92400e; font-size: 14px; font-weight: 600;">${securityName}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #fde68a;">
              <span style="color: #92400e; font-size: 14px;">Maturity Date:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #fde68a; text-align: right;">
              <span style="color: #92400e; font-size: 14px; font-weight: 600;">${this.formatDate(maturityDate)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <span style="color: #92400e; font-size: 14px;">Maturity Amount:</span>
            </td>
            <td style="padding: 8px 0; text-align: right;">
              <span style="color: #92400e; font-size: 14px; font-weight: 600;">${this.formatCurrency(maturityAmount)}</span>
            </td>
          </tr>
        </table>
      </div>
      
      <div style="background: #f8fafc; border-radius: 8px; padding: 20px; margin: 24px 0; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin: 0 0 12px 0; font-size: 16px; font-weight: 600;">Your Options:</h3>
        <ul style="color: #4b5563; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.6;">
          <li><strong>Reinvest:</strong> Automatically reinvest in a new security (recommended for continued growth)</li>
          <li><strong>Withdraw:</strong> Transfer funds to your bank account</li>
          <li><strong>Hold:</strong> Keep funds in your account for future opportunities</li>
        </ul>
      </div>
      
      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          💡 <strong>Pro Tip:</strong> Government securities offer competitive rates and tax advantages. Consider reinvesting to maximize your returns.
        </p>
      </div>
      
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 20px 0;">
            <a href="${reinvestUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              Explore Reinvestment Options
            </a>
          </td>
        </tr>
      </table>
      
      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;
    
    const html = this.getBaseTemplate('Investment Maturity Reminder', content);
    return this.sendEmail(email, '📅 Investment Maturity Reminder - Constant Treasury', html, 'MATURITY_REMINDER', userId);
  }

  /**
   * Send allocation notice email with contract link
   */
  async sendAllocationNoticeEmail(
    email: string,
    firstName: string,
    securityName: string,
    allocatedAmount: number,
    allocatedYield: number,
    settlementDate: Date,
    contractId: string,
    userId?: string,
  ): Promise<boolean> {
    const contractUrl = `${this.config.get('FRONTEND_URL')}/contracts/${contractId}`;
    const settlementUrl = `${this.config.get('FRONTEND_URL')}/trading/primary-market?tab=settlement`;

    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">✅</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Allocation Notice - Your Contract is Ready</h2>
      </div>

      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>

      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Your bid in the <strong>${securityName}</strong> auction has been successfully allocated. Your allocation contract note is ready for download.
      </p>

      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 24px; margin: 24px 0;">
        <h3 style="color: #166534; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Allocation Summary</h3>

        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0;">
              <span style="color: #166534; font-size: 14px;">Security:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${securityName}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0;">
              <span style="color: #166534; font-size: 14px;">Allocated Amount:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${this.formatCurrency(allocatedAmount)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0;">
              <span style="color: #166534; font-size: 14px;">Yield Rate:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #bbf7d0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${allocatedYield.toFixed(2)}%</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <span style="color: #166534; font-size: 14px;">Settlement Date:</span>
            </td>
            <td style="padding: 8px 0; text-align: right;">
              <span style="color: #166534; font-size: 14px; font-weight: 600;">${this.formatDate(settlementDate)}</span>
            </td>
          </tr>
        </table>
      </div>

      <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #92400e; margin: 0; font-size: 14px; font-weight: 500;">
          💰 <strong>Payment Required:</strong> Please ensure payment of ${this.formatCurrency(allocatedAmount)} is completed before the settlement date. Securities will be credited to your CSD account upon successful payment.
        </p>
      </div>

      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 10px 0;">
            <a href="${contractUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3); margin-right: 12px;">
              Download Contract Note
            </a>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding: 10px 0;">
            <a href="${settlementUrl}" style="background: #ffffff; color: #f97316; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; border: 2px solid #f97316;">
              View Settlement Details
            </a>
          </td>
        </tr>
      </table>

      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;

    const html = this.getBaseTemplate('Allocation Notice - Contract Ready', content);
    return this.sendEmail(email, '📄 Allocation Notice - Your Contract is Ready', html, 'ALLOCATION_NOTICE', userId);
  }

  /**
   * Send trade confirmation email with contract link
   */
  async sendTradeConfirmationEmail(
    email: string,
    firstName: string,
    securityName: string,
    quantity: number,
    price: number,
    amount: number,
    tradeNumber: string,
    side: 'BUY' | 'SELL',
    contractId: string,
    userId?: string,
  ): Promise<boolean> {
    const contractUrl = `${this.config.get('FRONTEND_URL')}/contracts/${contractId}`;
    const portfolioUrl = `${this.config.get('FRONTEND_URL')}/trading/portfolio`;

    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dbeafe; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">${side === 'BUY' ? '📈' : '📉'}</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Trade Confirmation - Contract Note Ready</h2>
      </div>

      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>

      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Your ${side === 'BUY' ? 'purchase' : 'sale'} order has been <strong>executed successfully</strong>. Your trade confirmation contract note is ready for download.
      </p>

      <div style="background: #f8fafc; border-radius: 8px; padding: 24px; margin: 24px 0; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Trade Details</h3>

        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Trade Number:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600; font-family: monospace;">${tradeNumber}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Security:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${securityName}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Side:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: ${side === 'BUY' ? '#059669' : '#dc2626'}; font-size: 14px; font-weight: 600;">${side}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Quantity:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${this.formatCurrency(quantity)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Price:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${this.formatCurrency(price)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <span style="color: #6b7280; font-size: 14px;">Total Amount:</span>
            </td>
            <td style="padding: 8px 0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${this.formatCurrency(amount)}</span>
            </td>
          </tr>
        </table>
      </div>

      <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #075985; margin: 0; font-size: 14px; font-weight: 500;">
          📋 <strong>Settlement:</strong> This trade will settle on T+2 (2 business days). Securities and funds will be transferred automatically.
        </p>
      </div>

      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 10px 0;">
            <a href="${contractUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3); margin-right: 12px;">
              Download Contract Note
            </a>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding: 10px 0;">
            <a href="${portfolioUrl}" style="background: #ffffff; color: #f97316; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; border: 2px solid #f97316;">
              View Portfolio
            </a>
          </td>
        </tr>
      </table>

      <p style="color: #1f2937; margin: 32px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;

    const html = this.getBaseTemplate('Trade Confirmation - Contract Ready', content);
    return this.sendEmail(email, `📄 Trade Confirmation - ${side} Order Executed`, html, 'TRADE_CONFIRMATION', userId);
  }

  /**
   * Send contract note with settlement instructions
   * Used for distributing contract notes to trustees, fund managers, and clients
   */
  async sendContractNoteWithSettlement(
    email: string,
    firstName: string,
    contractNote: {
      contractNumber: string;
      securityName: string;
      securityCode: string;
      amount: number;
      yield: number;
      settlementDate: Date;
      maturityDate: Date;
      contractId: string;
    },
    userId?: string,
  ): Promise<boolean> {
    const contractUrl = `${this.config.get('FRONTEND_URL')}/contracts/${contractNote.contractId}`;
    const settlementUrl = `${this.config.get('FRONTEND_URL')}/trading/primary-market?tab=settlement`;

    const content = `
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="width: 80px; height: 80px; background: #dbeafe; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px auto;">
          <span style="font-size: 40px;">📋</span>
        </div>
        <h2 style="color: #1f2937; margin: 0 0 8px 0; font-size: 24px; font-weight: 600;">Contract Note</h2>
        <p style="color: #6b7280; margin: 0; font-size: 14px;">Ref: ${contractNote.contractNumber}</p>
      </div>

      <p style="color: #4b5563; margin: 0 0 16px 0; font-size: 16px;">
        Dear ${firstName},
      </p>

      <p style="color: #4b5563; margin: 0 0 24px 0; font-size: 16px;">
        Please find below the details of your contract note for the <strong>${contractNote.securityName}</strong> allocation. Kindly arrange settlement as per the instructions below.
      </p>

      <div style="background: #f8fafc; border-radius: 8px; padding: 24px; margin: 24px 0; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Contract Details</h3>

        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Contract Number:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600; font-family: monospace;">${contractNote.contractNumber}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Security:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${contractNote.securityName} (${contractNote.securityCode})</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Face Value:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${this.formatCurrency(contractNote.amount)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Yield:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${contractNote.yield.toFixed(4)}%</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #6b7280; font-size: 14px;">Settlement Date:</span>
            </td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">
              <span style="color: #dc2626; font-size: 14px; font-weight: 600;">${this.formatDate(contractNote.settlementDate)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <span style="color: #6b7280; font-size: 14px;">Maturity Date:</span>
            </td>
            <td style="padding: 8px 0; text-align: right;">
              <span style="color: #1f2937; font-size: 14px; font-weight: 600;">${this.formatDate(contractNote.maturityDate)}</span>
            </td>
          </tr>
        </table>
      </div>

      <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 24px; margin: 24px 0;">
        <h3 style="color: #92400e; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">⚡ Settlement Instructions</h3>
        <p style="color: #92400e; margin: 0 0 12px 0; font-size: 14px;">
          Transfer of funds should be credited to Constant Capital's collection account below by <strong>Monday 9:00 AM</strong> or at the latest by <strong>10:00 AM on Monday</strong>.
        </p>

        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background: #fffbeb; border-radius: 6px; padding: 12px;">
          <tr>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;"><strong>Bank:</strong></td>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;">Zenith Bank Ghana</td>
          </tr>
          <tr>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;"><strong>SWIFT Code:</strong></td>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;">ZEBLGHAC</td>
          </tr>
          <tr>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;"><strong>Account Name:</strong></td>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;">Constant Capital - Collection Account Tbills</td>
          </tr>
          <tr>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;"><strong>Account Number:</strong></td>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e; font-family: monospace; font-weight: 600;">6010109500</td>
          </tr>
          <tr>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;"><strong>Branch:</strong></td>
            <td style="padding: 6px 12px; font-size: 14px; color: #92400e;">Head Office</td>
          </tr>
        </table>
      </div>

      <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 24px 0; border-radius: 0 6px 6px 0;">
        <p style="color: #991b1b; margin: 0; font-size: 14px; font-weight: 500;">
          📧 <strong>Proof of settlement</strong> should be sent to: <a href="mailto:trading@constantcap.com.gh" style="color: #991b1b; font-weight: 700;">trading@constantcap.com.gh</a>
        </p>
        <p style="color: #991b1b; margin: 8px 0 0 0; font-size: 14px;">
          📞 <strong>Contact:</strong> 0302500386 / 0244836183 / 0500793944
        </p>
      </div>

      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 10px 0;">
            <a href="${contractUrl}" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.3);">
              Download Contract Note (PDF)
            </a>
          </td>
        </tr>
      </table>

      <p style="color: #6b7280; font-size: 12px; margin: 24px 0 0 0; text-align: center;">
        Constant Capital (Ghana) Limited | #6 Tanbu Link, East Legon, PMB 171, KIA, Accra, Ghana<br>
        Tel: +233 302 500386 / 0244836183 / 0500793944 | Email: trading@constantcap.com.gh
      </p>

      <p style="color: #1f2937; margin: 24px 0 0 0; font-size: 16px;">
        Best regards,<br>
        <strong>The Constant Treasury Team</strong>
      </p>
    `;

    const html = this.getBaseTemplate('Contract Note - Settlement Required', content);
    return this.sendEmail(
      email,
      `📋 Contract Note: ${contractNote.securityName} - ${contractNote.contractNumber}`,
      html,
      'CONTRACT_NOTE_SETTLEMENT',
      userId,
    );
  }
}
