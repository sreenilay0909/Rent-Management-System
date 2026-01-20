# 🔧 Fix MongoDB Connection on Vercel

Your backend is deployed but can't connect to MongoDB. Here's how to fix it:

## Problem

The error "Failed to connect to MongoDB after 3 attempts" means:
- MongoDB Atlas can't be reached from Vercel
- OR the connection string is incorrect

## Solution 1: Check MongoDB Atlas Network Access

1. Go to https://cloud.mongodb.com
2. Click your project
3. Click "Network Access" in left sidebar
4. **You should see**: `0.0.0.0/0` (Allow access from anywhere)
5. **If not**: Click "Add IP Address" → "Allow Access from Anywhere" → Confirm

## Solution 2: Check Connection String Format

Your connection string should look EXACTLY like this:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smartrent
```

**Common Issues:**

❌ **Missing database name at the end**
```
mongodb+srv://user:pass@cluster.mongodb.net/
```
✅ **Should be:**
```
mongodb+srv://user:pass@cluster.mongodb.net/smartrent
```

❌ **Special characters in password**
If your password has `@`, `:`, `/`, `?`, `#`, `[`, `]`, you need to URL encode them:
- `@` becomes `%40`
- `:` becomes `%3A`
- `/` becomes `%2F`
- `?` becomes `%3F`

Example:
- Password: `Pass@word:123`
- Encoded: `Pass%40word%3A123`

## Solution 3: Update Environment Variable

1. **Remove old variable**:
   ```bash
   cd backend
   vercel env rm MONGODB_URI production
   ```

2. **Add new variable**:
   ```bash
   vercel env add MONGODB_URI
   ```
   - Mark as sensitive? → **yes**
   - Value? → Paste your CORRECT connection string
   - Environments? → **Production, Preview**

3. **Redeploy**:
   ```bash
   vercel --prod
   ```

4. **Test**:
   Visit: https://smartrent-backend.vercel.app/health

## Solution 4: Use Render Instead (Recommended)

Vercel serverless functions have limitations with MongoDB. Render is better for this:

**See: `DEPLOY-TO-RENDER.md`** for step-by-step instructions.

Render advantages:
- ✅ Better MongoDB support
- ✅ Persistent connections
- ✅ Easier debugging
- ✅ Free tier

## Quick Test

To verify your MongoDB connection string works, test it locally:

1. Update `backend/.env`:
   ```
   MONGODB_URI=your_connection_string_here
   MONGODB_DB_NAME=smartrent
   PORT=3002
   ```

2. Run locally:
   ```bash
   cd backend
   npm run dev
   ```

3. If it connects locally, the string is correct!
4. If it fails locally, fix the connection string first

## Still Not Working?

Try Render deployment instead - it's more reliable for MongoDB:
1. Read `DEPLOY-TO-RENDER.md`
2. Deploy backend to Render
3. Keep frontend on Vercel
4. Update frontend env variable to point to Render backend

This combination works great! 🎉
