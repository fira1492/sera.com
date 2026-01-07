# Abayhosting Email Setup Guide for Sera Inventory

## Step 1: Create Email Account in cPanel

1. **Login to your Abayhosting cPanel**
   - Go to: https://abayhosting.com/cpanel (or your specific cPanel URL)
   - Enter your cPanel username and password

2. **Create a New Email Account**
   - Find the "**Email Accounts**" section
   - Click "**+ Create**"
   - Fill in the form:
     - **Email**: `noreply@sera-inventory.com`
     - **Password**: Create a strong password (save it securely!)
     - **Storage Space**: 250 MB (default is fine)
   - Click "**Create Account**"

3. **Note Your Email Settings**
   After creation, you'll see these details:
   ```
   Email: noreply@sera-inventory.com
   SMTP Host: mail.sera-inventory.com
   SMTP Port: 465 (SSL) or 587 (TLS)
   Username: noreply@sera-inventory.com
   Password: [your chosen password]
   ```

---

## Step 2: Update Environment Variables

Add these to your `.env` file (both local and on the server):

```env
# Email Configuration (Abayhosting SMTP)
SMTP_HOST=mail.sera-inventory.com
SMTP_PORT=465
SMTP_USER=noreply@sera-inventory.com
SMTP_PASS=your_email_password_here
EMAIL_FROM=noreply@sera-inventory.com

# Optional: Keep your existing API keys as fallback
# BREVO_API_KEY=your_brevo_key
# RESEND_API_KEY=your_resend_key
```

---

## Step 3: Test the Email Service

### Test Locally:
1. Update your local `.env` file with the SMTP settings
2. Restart your server: `npm start` or `npm run dev`
3. Try logging in or registering - you should receive OTP emails

### Test on Live Server:
1. **Upload the updated `.env` file**:
   - Go to cPanel **File Manager**
   - Navigate to `/home/serainve/public_html/api/` (your server directory)
   - Upload or edit the `.env` file
   - Add the SMTP settings

2. **OR** Set environment variables via cPanel:
   - Go to "**Setup Node.js App**"
   - Find your app
   - Click "**Edit**"
   - Add environment variables:
     - `SMTP_HOST` = `mail.sera-inventory.com`
     - `SMTP_PORT` = `465`
     - `SMTP_USER` = `noreply@sera-inventory.com`
     - `SMTP_PASS` = `[your password]`
     - `EMAIL_FROM` = `noreply@sera-inventory.com`

3. **Restart the Node.js app** in cPanel

---

## Step 4: Files to Upload to Live Server

Upload these files to fix all the issues:

### Backend Files:
```
server/utils/emailService.js
server/utils/schemaFixer.js
server/controllers/salesController.js
server/controllers/paymentController.js
server/controllers/returnsController.js
server/routes/dashboardRoutes.js
server/utils/reportManager.js
server/middleware/rateLimiter.js
server/utils/telegramBot.js
```

### Frontend Files (after `npm run build`):
```
- Entire contents of client/out/ or client/.next/
- Upload to public_html/
```

---

## Step 5: Verify Email Functionality

### Test Password Reset:
1. Go to your login page
2. Click "Forgot Password?"
3. Enter your email
4. Check your inbox for the reset email

### Test OTP:
1. Try registering a new account
2. You should receive an OTP code via email

---

## Troubleshooting

### Email not sending?
Check server logs for errors:
- Common error: "**Authentication failed**" → Check username/password
- Common error: "**Connection timeout**" → Check SMTP_HOST and PORT
- Solution: Try port `587` instead of `465` if connection fails

### Test SMTP Connection:
You can test if your SMTP settings are correct using cPanel's "**Email

 Deliverability**" tool.

---

## Summary of Changes Made

✅ **Fixed Issues:**
1. 429 Too Many Requests → Increased rate limit to 1000/15min
2. Telegram Polling Errors → Silenced transient network errors
3. SQL Syntax Errors → Fixed admin dashboard queries
4. Profit Calculation → Correctly subtracts returns
5. Duplicate Commissions → Agents paid only once per shop
6. Admin Sales View → Admins can now view all sales
7. Duplicate Returns → Prevents returning same item twice
8. Old Account Sales → Added missing database columns

✅ **Email Service:**
- Password reset emails with beautiful templates
- Welcome emails for new users
- OTP emails (already working)
- Supports Brevo, Resend, and SMTP (Abayhosting)

---

## Need Help?

If emails still aren't working:
1. Check cPanel **Email Deliverability** for DNS issues
2. Verify your domain's SPF and DKIM records
3. Try sending a test email from cPanel's **Webmail**
4. Contact Abayhosting support if SMTP ports are blocked

---

**Last Updated**: January 2, 2026
**Version**: 1.0
