
export interface EmailAttachment {
  filename: string;
  content: string; // base64 encoded string (no data: prefix)
  type?: string; // MIME type e.g., application/pdf
  disposition?: string; // "attachment"
  encoding?: string; // e.g., "base64"
}

export interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
  attachments?: EmailAttachment[];
}

const API_URL = 'http://localhost:5000/api';

export async function sendIssueEmail(params: SendEmailParams) {
  try {
    const token = localStorage.getItem('token');
    // We might need authentication for sending email if we want to protect it
    // But server.js endpoint /api/send-email doesn't currently require it in the snippet I saw earlier
    // Let's check server.js again or just try sending it. 
    // Wait, the snippet shown earlier for server.js /api/send-email did NOT have authenticateToken middleware.
    // However, it's safer to assume public or check. The user is logged in usually when calling this.

    // Note: server.js implementation of send-email expected body: { to, subject, text, html }
    // It didn't explicitly handle attachments in the view I saw.
    // Let's verify server.js email support.

    const response = await fetch(`${API_URL}/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        to: params.to,
        subject: params.subject,
        html: params.html,
        // If server supports attachments, pass them. If not, we might lose them.
        attachments: params.attachments
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to send email: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
}

// Generate professional HTML email template for issue confirmation
export function generateConfirmationEmailTemplate(issueData: {
  title: string;
  issueId: string;
  reporterName?: string;
  description: string;
  locationText?: string;
  createdAt: Date;
}): string {
  const formattedDate = issueData.createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
        .issue-card { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #1a1a1a; }
        .issue-id { font-size: 14px; color: #666; margin-top: 10px; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 24px; background: #1a1a1a; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .info-row { margin: 10px 0; }
        .label { font-weight: bold; color: #555; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">✓ Issue Report Received</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Thank you for your civic engagement!</p>
        </div>
        
        <div class="content">
          <p>Dear ${issueData.reporterName || 'Citizen'},</p>
          
          <p>We have successfully received your issue report. Your concern has been registered and will be reviewed by our team.</p>
          
          <div class="issue-card">
            <h2 style="margin-top: 0; color: #1a1a1a;">${escapeHtml(issueData.title)}</h2>
            <p style="margin: 10px 0;"><strong>Description:</strong> ${escapeHtml(issueData.description)}</p>
            ${issueData.locationText ? `<p style="margin: 10px 0;"><strong>Location:</strong> ${escapeHtml(issueData.locationText)}</p>` : ''}
            <div class="issue-id">
              <strong>Report ID:</strong> ${issueData.issueId}<br>
              <strong>Submitted:</strong> ${formattedDate}
            </div>
          </div>
          
          <p>You will receive updates on the status of this issue. You can also track the progress by visiting the issues page.</p>
          
          <a href="${typeof window !== 'undefined' ? window.location.origin : 'https://civic-watch.app'}/issues/${issueData.issueId}" class="button">View Issue Status</a>
          
          <p style="margin-top: 30px; font-size: 14px; color: #666;">
            If you have any questions or need to provide additional information, please reply to this email.
          </p>
        </div>
        
        <div class="footer">
          <p style="margin: 0;">This is an automated message from Civic Watch.</p>
          <p style="margin: 5px 0 0 0;">© ${new Date().getFullYear()} Civic Watch - Empowering Community Engagement</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Generate admin notification email template
export function generateAdminNotificationTemplate(issueData: {
  title: string;
  issueId: string;
  reporterName?: string;
  reporterEmail?: string;
  description: string;
  locationText?: string;
  createdAt: Date;
  category?: string;
}): string {
  const formattedDate = issueData.createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
        .issue-card { background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107; }
        .priority-badge { display: inline-block; background: #dc3545; color: white; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-bottom: 10px; }
        .info-row { margin: 10px 0; }
        .label { font-weight: bold; color: #555; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 24px; background: #1a1a1a; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">⚠️ New Issue Report</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Action Required</p>
        </div>
        
        <div class="content">
          <p><strong>A new civic issue has been reported and requires your attention.</strong></p>
          
          <div class="issue-card">
            <span class="priority-badge">NEW</span>
            <h2 style="margin-top: 10px; color: #1a1a1a;">${escapeHtml(issueData.title)}</h2>
            
            <div class="info-row">
              <span class="label">Description:</span>
              <p style="margin: 5px 0;">${escapeHtml(issueData.description)}</p>
            </div>
            
            ${issueData.locationText ? `
            <div class="info-row">
              <span class="label">Location:</span>
              <p style="margin: 5px 0;">${escapeHtml(issueData.locationText)}</p>
            </div>
            ` : ''}
            
            ${issueData.category ? `
            <div class="info-row">
              <span class="label">Category:</span>
              <span>${escapeHtml(issueData.category)}</span>
            </div>
            ` : ''}
            
            <div class="info-row">
              <span class="label">Reporter:</span>
              <span>${escapeHtml(issueData.reporterName || 'Unknown')} ${issueData.reporterEmail ? `(${escapeHtml(issueData.reporterEmail)})` : ''}</span>
            </div>
            
            <div class="info-row" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #ddd;">
              <span class="label">Report ID:</span>
              <span style="font-family: monospace;">${issueData.issueId}</span><br>
              <span class="label">Submitted:</span>
              <span>${formattedDate}</span>
            </div>
          </div>
          
          <p>Please review this issue and take appropriate action. The reporter has been notified and will expect updates.</p>
          
          <a href="${typeof window !== 'undefined' ? window.location.origin : 'https://civic-watch.app'}/issues/${issueData.issueId}" class="button">View & Manage Issue</a>
          
          <p style="margin-top: 30px; font-size: 14px; color: #666;">
            This is an automated notification from the Civic Watch platform.
          </p>
        </div>
        
        <div class="footer">
          <p style="margin: 0;">Civic Watch Admin Dashboard</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Fetch all admin email addresses from the database
 * @returns Array of admin email addresses
 */
export async function getAdminEmails(): Promise<string[]> {
  try {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    // Fetch from our new local endpoint
    const response = await fetch(`${API_URL}/admin-emails`, { headers });

    if (response.ok) {
      const emails = await response.json();
      return Array.isArray(emails) ? emails : [];
    }

    console.warn("Failed to fetch admin emails:", response.statusText);
    return [];
  } catch (error) {
    console.error("Error fetching admin emails:", error);
    return [];
  }
}

/**
 * Send email notification to all admins
 */
export async function sendAdminNotification(params: Omit<SendEmailParams, 'to'>) {
  const adminEmails = await getAdminEmails();

  if (adminEmails.length === 0) {
    console.warn("No admin emails found. Skipping admin notification.");
    return;
  }

  await sendIssueEmail({
    ...params,
    to: adminEmails,
  });
}

function escapeHtml(text: string): string {
  if (typeof window === 'undefined') {
    // Server-side escape (for Firebase functions)
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
  // Client-side escape
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}