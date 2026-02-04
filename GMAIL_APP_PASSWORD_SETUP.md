# 🔐 Gmail App Password Setup - Required for Email Notifications

## ⚠️ Current Status

Your email credentials are configured but **Gmail is rejecting the login** because you're using your regular password instead of an App Password.

**Error:** `Invalid login: 535-5.7.8 Username and Password not accepted`

## ✅ Solution: Create a Gmail App Password

Gmail requires **App Passwords** for third-party applications (like CivicWatch) for security reasons.

---

## Step-by-Step Instructions

### Step 1: Enable 2-Step Verification

1. Go to your Google Account: https://myaccount.google.com/
2. Click on **"Security"** in the left sidebar
3. Scroll down to **"How you sign in to Google"**
4. Click on **"2-Step Verification"**
5. Follow the setup wizard to enable it (you'll need your phone)

### Step 2: Create an App Password

1. After 2-Step Verification is enabled, go back to **Security**
2. Click on **"2-Step Verification"** again
3. Scroll down to the bottom
4. Click on **"App passwords"**
5. You may need to sign in again
6. Under "Select app", choose **"Mail"**
7. Under "Select device", choose **"Other (Custom name)"**
8. Type: **"CivicWatch"**
9. Click **"GENERATE"**
10. **COPY the 16-character password** that appears (it will look like: `abcd efgh ijkl mnop`)

### Step 3: Update Your `.env` File

Replace your current password with the App Password:

```env
# Email Configuration for Notifications
EMAIL_SERVICE=gmail
EMAIL_USER=civicwatch22@gmail.com
EMAIL_PASSWORD=abcdefghijklmnop    ← PUT YOUR APP PASSWORD HERE (remove spaces)
EMAIL_FROM_NAME=CivicWatch
```

**Important**: Remove all spaces from the App Password when pasting!

### Step 4: Restart the Server

1. Stop the current server (Ctrl+C in terminal)
2. Restart it: `bun server.js`
3. You should see: `✅ Email service is ready`

### Step 5: Test Email Sending

Submit a test report on your website with a valid email address and check if the confirmation email arrives!

---

## Alternative: Use "Less Secure Apps" (NOT RECOMMENDED)

> [!CAUTION]
> This method is less secure and Google is phasing it out. Use App Passwords instead!

If you absolutely cannot use 2-Step Verification:
1. Go to https://myaccount.google.com/lesssecureapps
2. Turn on "Allow less secure apps"
3. This may not work as Google is disabling this feature

---

## Quick Reference

| Item | Value |
|------|-------|
| Email Address | `civicwatch22@gmail.com` |
| Current Password (won't work) | `Civic@2025` |
| App Password (needed) | **Create one using steps above** |

---

## Troubleshooting

**Q: I don't see "App passwords" option**
- Make sure 2-Step Verification is fully enabled first
- Sign out and sign back in
- Try accessing directly: https://myaccount.google.com/apppasswords

**Q: App password still doesn't work**
- Make sure you removed all spaces from the 16-character password
- Make sure you're using the App Password, not your regular password
- Restart the server after updating `.env`

**Q: Email still not sending**
- Check server console for error messages
- Verify EMAIL_USER matches your Gmail exactly
- Check Gmail "Sent" folder to see if emails are going out

---

## Need Help?

Let me know if you have any issues creating the App Password and I'll help troubleshoot!
