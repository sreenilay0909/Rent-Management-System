# 🚀 Deploy to Render (Easier Alternative)

Render is easier for MongoDB connections than Vercel. Follow these steps:

## Step 1: Prepare Your MongoDB Atlas

1. Go to https://cloud.mongodb.com
2. Make sure your cluster is created
3. Click "Network Access" → Verify "0.0.0.0/0" is allowed
4. Click "Database Access" → Verify your user exists
5. Click "Connect" → "Connect your application"
6. Copy your connection string (should look like):
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smartrent
   ```

## Step 2: Deploy Backend to Render

1. **Push your code to GitHub** (if not already):
   ```bash
   git init
   git add .
   git commit -m "Ready for deployment"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Go to Render**: https://render.com
3. **Sign up** with GitHub
4. **Click "New +" → "Web Service"**
5. **Connect your repository**
6. **Configure**:
   - **Name**: `smartrent-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`

7. **Add Environment Variables**:
   Click "Advanced" → "Add Environment Variable":
   - `MONGODB_URI` = Your MongoDB connection string
   - `MONGODB_DB_NAME` = `smartrent`
   - `PORT` = `3002`

8. **Click "Create Web Service"**

9. **Wait 5 minutes** for deployment

10. **Copy your backend URL** (looks like: `https://smartrent-backend.onrender.com`)

## Step 3: Update Frontend

1. **Update `.env.local`**:
   ```
   VITE_API_URL=https://smartrent-backend.onrender.com/api
   GEMINI_API_KEY=your_gemini_api_key
   ```

2. **Deploy frontend to Vercel**:
   ```bash
   cd ..
   vercel env rm VITE_API_URL production
   vercel env add VITE_API_URL
   ```
   Paste: `https://smartrent-backend.onrender.com/api`

   ```bash
   vercel --prod
   ```

## Step 4: Test

1. Visit: `https://smartrent-backend.onrender.com/health`
   - Should return: `{"status":"ok",...}`

2. Visit your frontend: `https://smartrent-frontend-beta.vercel.app`
   - Should work!

## Why Render Instead of Vercel for Backend?

- ✅ Better MongoDB connection handling
- ✅ Persistent connections (not serverless)
- ✅ Easier environment variable management
- ✅ Better for long-running processes
- ✅ Free tier available

## Troubleshooting

### "Build failed"
- Check the build logs in Render dashboard
- Verify `backend/package.json` has correct scripts

### "Application failed to respond"
- Check Runtime Logs in Render dashboard
- Verify MongoDB connection string is correct
- Check MongoDB Atlas network access allows 0.0.0.0/0

### "CORS error"
- Update `backend/api/index.ts` CORS origin to include your Render URL
- Redeploy

## Alternative: Keep Both on Vercel

If you want to fix Vercel, the issue is likely:

1. **MongoDB Atlas Network Access**:
   - Go to MongoDB Atlas
   - Network Access → Add IP Address
   - Choose "Allow Access from Anywhere" (0.0.0.0/0)

2. **Connection String Format**:
   - Make sure it's: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`
   - Password should NOT have special characters like @, :, /, ?
   - If it does, URL encode them

3. **Redeploy**:
   ```bash
   vercel --prod
   ```

Choose whichever platform works best for you!
