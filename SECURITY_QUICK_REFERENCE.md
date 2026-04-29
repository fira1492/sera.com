# Security Quick Reference Guide

## 🚀 Quick Start - Secure Deployment

### 1. Generate Strong JWT Secret
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Copy the output and add to your `.env` file:
```
JWT_SECRET=your_generated_secret_here
```

### 2. Required Environment Variables
```env
# CRITICAL - Server won't start without these
JWT_SECRET=<32+ character random string>
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=sera_inventory

# RECOMMENDED - For full functionality
CHAPA_SECRET_KEY=your_chapa_key
TELEGRAM_BOT_TOKEN=your_telegram_token
CLIENT_URL=https://yourdomain.com
NODE_ENV=production
```

### 3. Password Requirements
Users must create passwords with:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

### 4. Rate Limits
- General API: 100 requests per 15 minutes
- Auth endpoints: 10 requests per 15 minutes
- Payment endpoints: 10 requests per 15 minutes
- Public search: 100 requests per 15 minutes

---

## 🔒 Security Features Enabled

✅ Password hashing with bcrypt (10 rounds)
✅ JWT token authentication with expiration
✅ SQL injection prevention (parameterized queries)
✅ SQL LIKE injection prevention (character escaping)
✅ Rate limiting on all endpoints
✅ CORS protection
✅ Helmet security headers (CSP, HSTS, XSS, etc.)
✅ Input validation
✅ Password strength enforcement
✅ Environment variable validation
✅ Secure error handling (no info leakage)
✅ Activity logging for audit trail

---

## ⚠️ Security Warnings

### DO NOT:
- ❌ Use default JWT secrets
- ❌ Expose API keys in code
- ❌ Run in production without HTTPS
- ❌ Disable rate limiting
- ❌ Log sensitive data
- ❌ Trust user input without validation

### DO:
- ✅ Use strong, unique secrets
- ✅ Enable HTTPS in production
- ✅ Regularly update dependencies
- ✅ Monitor logs for suspicious activity
- ✅ Backup database regularly
- ✅ Keep NODE_ENV=production in production

---

## 🛡️ Testing Security

### Test JWT Secret Validation
```bash
# Server should fail to start without JWT_SECRET
unset JWT_SECRET
npm start
# Expected: Error message about missing JWT_SECRET
```

### Test Password Strength
Try registering with weak passwords:
- "12345678" - Should fail (no uppercase/lowercase)
- "password" - Should fail (no numbers/uppercase)
- "Pass123" - Should fail (less than 8 chars)
- "Password123" - Should succeed ✅

### Test Rate Limiting
```bash
# Make 101 requests to public API within 15 minutes
# 101st request should return 429 Too Many Requests
```

---

## 📊 Security Monitoring

### What to Monitor:
1. Failed login attempts (potential brute force)
2. Rate limit violations (potential DoS)
3. 401/403 errors (unauthorized access attempts)
4. Database errors (potential SQL injection)
5. Unusual traffic patterns

### Log Files to Review:
- Application logs (console output)
- Database query logs
- Web server access logs
- Error logs

---

## 🔧 Troubleshooting

### "Server configuration error" on startup
**Cause**: Missing JWT_SECRET or other required env vars
**Fix**: Set all required environment variables

### "Invalid or expired token"
**Cause**: JWT_SECRET changed or token expired
**Fix**: User needs to login again

### "Too many requests"
**Cause**: Rate limit exceeded
**Fix**: Wait 15 minutes or adjust rate limits if legitimate traffic

### "Password must contain..."
**Cause**: Password doesn't meet strength requirements
**Fix**: Use stronger password with mixed case and numbers

---

## 📞 Emergency Response

### If You Suspect a Security Breach:

1. **Immediate Actions**:
   - Change JWT_SECRET immediately
   - Rotate all API keys (Chapa, Telegram)
   - Force all users to re-login
   - Review recent logs for suspicious activity

2. **Investigation**:
   - Check activity logs for unauthorized access
   - Review database for unauthorized changes
   - Analyze traffic patterns
   - Identify compromised accounts

3. **Recovery**:
   - Patch the vulnerability
   - Restore from backup if needed
   - Notify affected users
   - Document the incident

4. **Prevention**:
   - Implement additional security measures
   - Conduct security audit
   - Update security policies
   - Train team on security best practices

---

## 📚 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

**Last Updated**: December 2024
**Version**: 1.0
