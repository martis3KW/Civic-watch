// Test the newly generated App Password
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'civicwatch22@gmail.com',
    pass: 'hfyqqnotzuiipjop'
  }
});

console.log('Testing newly generated Gmail App Password...');

try {
  await transporter.verify();
  console.log('✅ Gmail authentication SUCCESSFUL!');

  // Send test email
  const info = await transporter.sendMail({
    from: '"CivicWatch" <civicwatch22@gmail.com>',
    to: 'civicwatch22@gmail.com',
    subject: '🎉 CivicWatch Email System - Working!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #2563eb; font-size: 32px; margin: 0;">🎉 Success!</h1>
          </div>
          <p style="font-size: 18px; line-height: 1.6; color: #1f2937;">
            <strong>Your Gmail App Password is working perfectly!</strong>
          </p>
          <div style="background: #dcfce7; border-left: 4px solid #10b981; padding: 16px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; color: #065f46; font-weight: 600;">
              ✅ Email notifications are now fully configured
            </p>
          </div>
          <h2 style="color: #1f2937; font-size: 20px; margin-top: 24px;">What's working:</h2>
          <ul style="line-height: 1.8; color: #4b5563;">
            <li>Gmail SMTP connection ✅</li>
            <li>Email authentication ✅</li>
            <li>Email delivery ✅</li>
          </ul>
          <p style="margin-top: 24px; color: #1f2937;">
            Users will now receive confirmation emails when they submit civic issue reports on your website.
          </p>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #9ca3af; font-size: 13px; text-align: center; margin: 0;">
            This is an automated test from CivicWatch Email Service
          </p>
        </div>
      </div>
    `
  });

  console.log('✅ Test email sent successfully!');
  console.log('📧 Message ID:', info.messageId);
  console.log('\n🎉 EMAIL SYSTEM IS READY!');
  console.log('📬 Check civicwatch22@gmail.com inbox for the test email');
} catch (error) {
  console.error('❌ Error:', error.message);
}
