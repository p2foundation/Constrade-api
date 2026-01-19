const nodemailer = require('nodemailer');
require('dotenv').config();

async function testEmail() {
  console.log('🧪 Testing email configuration...');
  
  // Create transporter with same config as EmailService
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    // Verify connection
    console.log('📡 Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection verified successfully');

    // Send test email
    console.log('📧 Sending test email...');
    const testEmail = {
      from: process.env.SMTP_FROM,
      to: process.env.SMTP_USER, // Send to self for testing
      subject: '🧪 Constant Treasury Email Test',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <div style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Constant Treasury</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0 0;">Email System Test</p>
          </div>
          
          <div style="padding: 30px; background: #f8fafc;">
            <h2 style="color: #1f2937; margin: 0 0 16px 0;">🎉 Test Successful!</h2>
            <p style="color: #4b5563; margin: 0 0 16px 0;">
              This is a test email from the Constant Treasury email system.
            </p>
            <p style="color: #4b5563; margin: 0 0 24px 0;">
              If you're seeing this, the SMTP configuration is working correctly.
            </p>
            
            <div style="background: #e0f2fe; border-left: 4px solid #0ea5e9; padding: 16px; margin: 24px 0;">
              <p style="color: #075985; margin: 0; font-size: 14px;">
                <strong>Test Details:</strong><br>
                • SMTP Host: ${process.env.SMTP_HOST}<br>
                • SMTP Port: ${process.env.SMTP_PORT}<br>
                • From: ${process.env.SMTP_FROM}<br>
                • To: ${process.env.SMTP_USER}<br>
                • Time: ${new Date().toLocaleString('en-GH', { timeZone: 'Africa/Accra' })}
              </p>
            </div>
            
            <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
              <tr>
                <td align="center" style="padding: 20px 0;">
                  <a href="${process.env.FRONTEND_URL || 'https://constanttreasury.com'}" 
                     style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); 
                            color: white; padding: 16px 32px; text-decoration: none; 
                            border-radius: 8px; display: inline-block; font-weight: 600;">
                    Visit Constant Treasury
                  </a>
                </td>
              </tr>
            </table>
          </div>
          
          <div style="background: #1f2937; color: #9ca3af; padding: 20px; text-align: center; font-size: 12px;">
            <p style="margin: 0 0 8px 0;">
              © 2025 Constant Treasury. Powered by Constant Capital Ghana.
            </p>
            <p style="margin: 0; font-size: 11px;">
              This email contains confidential information. For regulatory compliance, this email is logged and monitored.
              Constant Treasury is regulated by the Securities and Exchange Commission (SEC) of Ghana and operates under Bank of Ghana guidelines.
            </p>
          </div>
        </div>
      `,
    };

    const result = await transporter.sendMail(testEmail);
    console.log('✅ Test email sent successfully!');
    console.log(`📬 Message ID: ${result.messageId}`);
    console.log(`📍 Preview URL: ${nodemailer.getTestMessageUrl(result)}`);
    
    return true;
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    
    if (error.message.includes('535') || error.message.includes('username and password') || error.message.includes('Application-specific password required')) {
      console.log('\n💡 Gmail SMTP Fix Required:');
      console.log('1. Enable 2FA on your Gmail account (if not already enabled)');
      console.log('2. Generate an App Password: https://myaccount.google.com/apppasswords');
      console.log('3. Use the 16-character App Password instead of your regular password in SMTP_PASS');
      console.log('4. Update your .env file with the new App Password');
      console.log('\n📧 The email system is correctly configured - just needs the App Password!');
    }
    
    return false;
  } finally {
    transporter.close();
  }
}

// Check environment variables
console.log('🔍 Checking environment variables...');
const requiredVars = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'];
const missingVars = requiredVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Missing environment variables:', missingVars.join(', '));
  process.exit(1);
}

console.log('✅ All environment variables found');

// Run the test
testEmail().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
