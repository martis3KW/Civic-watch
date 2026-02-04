# Email Notification Setup Guide

This guide explains how to configure email notifications for CivicWatch report submissions.

## Overview

When users submit civic issue reports, they automatically receive a confirmation email containing:
- Report ID and details
- Report category, location, and description  
- Uploaded image (if provided)
- Next steps information

## Gmail Setup (Recommended)

### Step 1: Create a Gmail App Password

Since Gmail requires 2-factor authentication for app access, you need to create an App Password:

1. **Go to your Google Account settings**: https://myaccount.google.com/
2. **Navigate to Security**
3. **Enable 2-Step Verification** (if not already enabled)
   - Click "2-Step Verification"
   - Follow the setup wizard
4. **Create App Password**:
   - Go back to Security
   - Click "2-Step Verification"
   - Scroll down and click "App passwords"
   - Select app: "Mail"
   - Select device: "Other (Custom name)"
   - Enter name: "CivicWatch"
   - Click "GENERATE"
   - **Copy the 16-character password** (you'll use this in the next step)

### Step 2: Configure Environment Variables

Edit the `.env` file in the project root:

```env
# Email Configuration for Notifications
EMAIL_SERVICE=gmail
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
EMAIL_FROM_NAME=CivicWatch
```

**Example:**
```env
EMAIL_SERVICE=gmail
EMAIL_USER=civicwatch.reports@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
EMAIL_FROM_NAME=CivicWatch Community Portal
```

### Step 3: Restart the Server

```bash
cd server
npm run dev
```

You should see:
```
Server is running on port 5000
✅ Email service is ready
```

## Using Other Email Providers

### Outlook/Hotmail

```env
EMAIL_SERVICE=outlook
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
EMAIL_FROM_NAME=CivicWatch
```

### Custom SMTP Server

```env
EMAIL_SERVICE=smtp
EMAIL_HOST=smtp.your-provider.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@domain.com
EMAIL_PASSWORD=your-password
EMAIL_FROM_NAME=CivicWatch
```

## Testing Email Delivery

1. **Submit a test report** through the application
2. **Provide a valid email address** when submitting
3. **Check the server console** for confirmation:
   ```
   ✅ Confirmation email sent to user@example.com
   ```
4. **Check your inbox** for the confirmation email

## Troubleshooting

### "Email credentials not configured"
- Make sure `.env` file has all required EMAIL_* variables
- Restart the server after changing `.env`

### "Invalid login" or authentication errors
- For Gmail: Make sure you're using the **App Password**, not your regular password
- For Gmail: Verify 2-Step Verification is enabled
- Check that EMAIL_USER is correct

### Emails not being received
- Check spam/junk folder
- Verify the email address is correct in the report
- Check server console for error messages

### Email sending is slow
- Email sending is asynchronous and doesn't block report submission
- Reports are saved immediately, emails send in the background

## Email Template Customization

The email template is located in `server/emailService.js`. You can customize:
- Colors and branding
- Email content and wording
- Logo and header
- Footer information

## Security Notes

- Never commit `.env` file to version control
- Use App Passwords for Gmail (never use regular passwords)
- Keep EMAIL_PASSWORD secure
- Consider using environment-specific email addresses

## Support

If you encounter issues:
1. Check server console logs for error messages
2. Verify `.env` configuration
3. Test with a simple email first
4. Check firewall and network settings
