import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

// Create reusable transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'civicwatch22@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'hfyqqnotzuiipjop'
  }
});

/**
 * Send report confirmation email to user
 * @param {string} userEmail - Recipient email address
 * @param {Object} reportDetails - Report information
 * @param {string} reportDetails.id - Report ID
 * @param {string} reportDetails.title - Report title
 * @param {string} reportDetails.description - Report description
 * @param {string} reportDetails.category - Report category
 * @param {string} reportDetails.location - Report location
 * @param {string} reportDetails.createdAt - Timestamp
 * @param {string} imagePath - Path to uploaded image (optional)
 * @param {string} pdfPath - Path to generated PDF report (optional)
 */
export async function sendReportConfirmation(userEmail, reportDetails, imagePath = null, pdfPath = null) {
  try {
    const fromName = process.env.EMAIL_FROM_NAME || 'CivicWatch';

    // Build HTML email template
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
          }
          .container {
            background: white;
            border-radius: 12px;
            padding: 32px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            padding-bottom: 24px;
            border-bottom: 2px solid #e5e7eb;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 8px;
          }
          .subtitle {
            color: #6b7280;
            font-size: 14px;
          }
          .content {
            padding: 24px 0;
          }
          h2 {
            color: #1f2937;
            font-size: 20px;
            margin-bottom: 16px;
          }
          .success-badge {
            background: #10b981;
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            display: inline-block;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 20px;
          }
          .report-details {
            background: #f9fafb;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .detail-row {
            margin-bottom: 12px;
            padding-bottom: 12px;
            border-bottom: 1px solid #e5e7eb;
          }
          .detail-row:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
          }
          .detail-label {
            font-weight: 600;
            color: #6b7280;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
          }
          .detail-value {
            color: #1f2937;
            font-size: 15px;
          }
          .report-id {
            font-family: 'Courier New', monospace;
            background: #e0e7ff;
            padding: 4px 8px;
            border-radius: 4px;
            color: #3730a3;
            font-weight: 600;
          }
          .footer {
            text-align: center;
            padding-top: 24px;
            border-top: 2px solid #e5e7eb;
            color: #6b7280;
            font-size: 13px;
          }
          .next-steps {
            background: #eff6ff;
            border-left: 4px solid #2563eb;
            padding: 16px;
            margin: 20px 0;
          }
          .next-steps h3 {
            margin-top: 0;
            color: #1e40af;
            font-size: 16px;
          }
          .next-steps ul {
            margin: 8px 0;
            padding-left: 20px;
          }
          .next-steps li {
            margin: 4px 0;
            color: #475569;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🏛️ CivicWatch</div>
            <div class="subtitle">Civic Issue Reporting Platform</div>
          </div>
          
          <div class="content">
            <div class="success-badge">✓ Report Submitted Successfully</div>
            
            <h2>Thank you for your report!</h2>
            <p>Your civic issue report has been successfully submitted and is now being reviewed by our team. We appreciate your contribution to making our community better.</p>
            
            <div class="report-details">
              <div class="detail-row">
                <div class="detail-label">Report ID</div>
                <div class="detail-value"><span class="report-id">#${reportDetails.id}</span></div>
              </div>
              
              <div class="detail-row">
                <div class="detail-label">Title</div>
                <div class="detail-value">${reportDetails.title}</div>
              </div>
              
              <div class="detail-row">
                <div class="detail-label">Category</div>
                <div class="detail-value">${reportDetails.category}</div>
              </div>
              
              <div class="detail-row">
                <div class="detail-label">Location</div>
                <div class="detail-value">${reportDetails.location}</div>
              </div>
              
              <div class="detail-row">
                <div class="detail-label">Description</div>
                <div class="detail-value">${reportDetails.description}</div>
              </div>
              
              <div class="detail-row">
                <div class="detail-label">Submitted On</div>
                <div class="detail-value">${new Date(reportDetails.createdAt).toLocaleString()}</div>
              </div>
            </div>
            
            <div class="next-steps">
              <h3>What happens next?</h3>
              <ul>
                <li>Our team will review your report within 24-48 hours</li>
                <li>You'll receive updates via email as the status changes</li>
                <li>You can track your report's progress on the CivicWatch platform</li>
              </ul>
            </div>
          </div>
          
          <div class="footer">
            <p>This is an automated confirmation email from CivicWatch.</p>
            <p style="margin-top: 8px;">If you have any questions, please contact us through the platform.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"${fromName}" <${process.env.EMAIL_USER || 'civicwatch22@gmail.com'}>`,
      to: userEmail,
      subject: `Report Confirmed - #${reportDetails.id} | CivicWatch`,
      html: htmlContent,
      attachments: [
        ...(imagePath ? [{
          filename: path.basename(imagePath),
          path: imagePath
        }] : []),
        ...(pdfPath ? [{
          filename: `CivicWatch-Report-${reportDetails.id}.pdf`,
          path: pdfPath
        }] : [])
      ]
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return { success: false, error: error.message };
  }
}

// Verify transporter configuration on startup
export async function verifyEmailConfig() {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.warn('⚠️  Email credentials not configured in .env file');
      return false;
    }

    await transporter.verify();
    console.log('✅ Email service is ready');
    return true;
  } catch (error) {
    console.error('❌ Email service configuration error:', error.message);
    return false;
  }
}
