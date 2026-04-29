# Start Backend Server

## The 404 errors mean your backend server is not running!

### Quick Fix:

1. **Open a new terminal/command prompt**
2. **Navigate to backend**:
   ```bash
   cd deploy_package/backend
   ```

3. **Install dependencies** (if not done):
   ```bash
   npm install
   ```

4. **Start the server**:
   ```bash
   npm start
   ```

5. **You should see**:
   ```
   ✅ Database Connected
   🚀 Server running on port 5000
   ```

### Test Backend:
Visit: `http://localhost:5000/api/public/categories`

If it works, your search page will work!

### For Development:
- **Frontend**: `npm run dev` (port 3000)
- **Backend**: `npm start` (port 5000)

Both need to run simultaneously!