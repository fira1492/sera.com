# Telegram Bot Setup Guide

## 🤖 Creating Your Telegram Bot

### Step 1: Talk to BotFather
1. Open Telegram and search for `@BotFather`
2. Start a chat and send `/newbot`
3. Follow the prompts:
   - Choose a **name** for your bot (e.g., "Sera Inventory Bot")
   - Choose a **username** ending in 'bot' (e.g., "sera_inventory_bot")

### Step 2: Get Your Bot Token
- BotFather will give you a token that looks like: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`
- **Keep this token secret!** Never commit it to GitHub

### Step 3: Configure Environment Variable
1. Open `server/.env` file
2. Add your bot token:
```env
TELEGRAM_BOT_TOKEN=your_actual_token_here
```

### Step 4: Run Database Migration
Execute the SQL migration to add Telegram support:
```bash
# From the server directory
mysql -u root -p sera_inventory < database/migrations/add_telegram_support.sql
```

Or manually run the SQL commands in your MySQL client.

### Step 5: Restart Server
```bash
cd server
npm start
```

You should see: `✅ Telegram Bot initialized successfully`

---

## 👥 User Setup

### Linking Telegram Account

1. **Find Your Bot**
   - Open Telegram
   - Search for your bot username (e.g., `@sera_inventory_bot`)

2. **Start the Bot**
   - Click "Start" or send `/start`
   - The bot will send you your Chat ID

3. **Link in Dashboard**
   - Log in to Sera Inventory
   - Go to **Settings → Telegram**
   - Paste your Chat ID
   - Click "Link Account"

4. **Test Notifications**
   - Click "Send Test" to verify it works
   - You should receive a test message in Telegram

---

## 🔔 Notification Types

Your bot will send notifications for:

### 1. Low Stock Alerts
- Triggered when product quantity falls below minimum stock level
- Sent immediately to shop owners

### 2. New Order Notifications
- Sent when a new sale is completed
- Includes order ID, total amount, and item count

### 3. Daily Sales Reports
- Sent at 6 PM daily (configurable)
- Includes total revenue, orders, items sold, and new customers

### 4. Custom Admin Broadcasts
- Admins can send messages to all users or specific roles
- Useful for announcements and updates

---

## 🛠️ Bot Commands

Users can interact with the bot using these commands:

- `/start` - Get your Chat ID and setup instructions
- `/help` - Show available commands
- `/status` - Check if your account is linked

---

## 🔧 Admin Features

### Broadcast Messages
Admins can send messages to all users:

```javascript
POST /api/telegram/broadcast
{
  "message": "🎉 New feature released!",
  "roleFilter": "shop_owner" // optional: admin, shop_owner, staff
}
```

### Testing
Send a test notification:
```javascript
POST /api/telegram/test
```

---

## 📊 Automatic Notifications

### Low Stock Integration
The system automatically sends alerts when:
- Product stock falls below `min_stock_level`
- Only sends once per product per day (to avoid spam)

### Order Integration
Notifications are sent when:
- A new sale is completed via POS
- Sent to the shop owner's linked Telegram

### Daily Reports
Scheduled to run at 6 PM daily:
- Calculates day's statistics
- Sends to all shop owners with notifications enabled

---

## 🔒 Security Notes

- **Token Safety**: Never expose your bot token publicly
- **Chat ID Validation**: Users must manually link their Chat ID
- **Rate Limiting**: Built-in to prevent abuse
- **Privacy**: Only linked users receive notifications

---

## 🐛 Troubleshooting

### Bot Not Responding
1. Check if `TELEGRAM_BOT_TOKEN` is set in `.env`
2. Verify the token is correct from BotFather
3. Check server logs for errors
4. Restart the server

### Notifications Not Sending
1. Verify user has linked their Chat ID
2. Check `telegram_notifications_enabled` is TRUE in database
3. Test with `/status` command in bot
4. Check server logs for API errors

### Chat ID Not Working
1. Make sure to use `/start` first
2. Copy the exact Chat ID from bot message
3. No spaces or extra characters
4. Try unlinking and relinking

---

## 🚀 Advanced Configuration

### Change Daily Report Time
Update in database:
```sql
UPDATE telegram_settings 
SET setting_value = '09:00' 
WHERE setting_key = 'daily_report_time';
```

### Disable Specific Notifications
```sql
UPDATE telegram_settings 
SET setting_value = 'false' 
WHERE setting_key = 'low_stock_notifications';
```

---

## 📱 Example Bot Messages

### Welcome Message
```
🎉 Welcome to Sera Inventory Bot!

Hi John! To link your account:

1. Copy your Chat ID: `123456789`
2. Go to Settings in your Sera dashboard
3. Paste the Chat ID to enable notifications

You'll receive:
✅ Low stock alerts
✅ New order notifications
✅ Daily sales reports
```

### Low Stock Alert
```
⚠️ LOW STOCK ALERT

📦 Product: Premium Coffee Beans
📊 Current Stock: 5
📉 Minimum Required: 20

Please restock soon!
```

### New Order
```
🛒 NEW ORDER RECEIVED

📋 Order ID: #12345
💰 Total: $127.50
📦 Items: 8

Check your dashboard for details.
```

---

## 💡 Tips

1. **Test First**: Always test with your personal account before rolling out
2. **Clear Instructions**: Provide users with clear setup instructions
3. **Monitor Logs**: Check server logs for notification delivery issues
4. **Backup Token**: Save your bot token securely in a password manager
5. **Update Users**: Notify users when you make changes to the bot

---

## 📞 Support

For issues or questions:
- Check server logs: `npm run dev`
- MySQL connection: Verify database is running
- Telegram API: Check [Telegram Bot API Docs](https://core.telegram.org/bots/api)

---

**Happy Notifying! 🎉**
