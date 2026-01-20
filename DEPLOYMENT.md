# 🚀 Deployment Guide - SmartRent Application

This guide will help you deploy your SmartRent application to the cloud. We'll cover the most popular and easiest options.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Option 1: Vercel + MongoDB Atlas (Recommended - Easiest)](#option-1-vercel--mongodb-atlas-recommended)
3. [Option 2: Render (All-in-One)](#option-2-render-all-in-one)
4. [Option 3: Railway (Simple)](#option-3-railway)
5. [Option 4: Heroku + MongoDB Atlas](#option-4-heroku--mongodb-atlas)

---

## Overview

Your app has two parts:
- **Frontend:** React app (static files)
- **Backend:** Node.js/Express API server
- **Database:** MongoDB

We need to deploy all three components.

---

## Option 1: Vercel + MongoDB Atlas (Recommended)

**Best for:** Beginners, free tier available, very fast deployment

### Step 1: Set Up MongoDB Atlas (Database)

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Click "Try Free"
   - Sign up with email or Google

2. **Create a Cluster**
   - Click "Build a Database"
   - Choose "FREE" (M0 Sandbox)
   - Select a cloud provider (AWS recommended)
   - Choose a region close to you
   - Click "Create Cluster"

3. **Create Database User**
   - Click "Database Access" in left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `smartrent-user`
   - Password: Click "Autogenerate Secure Password" (SAVE THIS!)
   - User Privileges: "Read and write to any database"
   - Click "Add User"

4. **Allow Network Access**
   - Click "Network Access" in left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String**
   - Click "Database" in left sidebar
   - Click "Connect" on your cluster
   - Click "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://smartrent-user:<password>@cluster0.xxxxx.mongodb.net/`)
   - Replace `<password>` with your actual password
   - Add database name at the end: `mongodb+srv://smartrent-user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/smartrent`
   - **SAVE THIS CONNECTION STRING!**

### Step 2: Deploy Backend to Vercel

1. **Prepare Backend for Vercel**

Create `backend/vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "src/server.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "src/server.ts"
    }
  ]
}
```

2. **Update Backend Package.json**

Add to `backend/package.json`:
```json
{
  "engines": {
    "node": "18.x"
  }
}
```

3. **Install Vercel CLI**
```bash
npm install -g vercel
```

4. **Deploy Backend**
```bash
cd backend
vercel login
vercel
```

Follow prompts:
- Set up and deploy? **Y**
- Which scope? Choose your account
- Link to existing project? **N**
- Project name? **smartrent-backend**
- Directory? **./backend** (or just press Enter)
- Override settings? **N**

5. **Add Environment Variables**
```bash
vercel env add MONGODB_URI
```
Paste your MongoDB Atlas connection string

```bash
vercel env add MONGODB_DB_NAME
```
Type: `smartrent`

```bash
vercel env add PORT
```
Type: `3002`

6. **Deploy Again with Environment Variables**
```bash
vercel --prod
```

7. **Save Your Backend URL**
   - You'll get a URL like: `https://smartrent-backend.vercel.app`
   - **SAVE THIS URL!**

### Step 3: Deploy Frontend to Vercel

1. **Update Frontend Environment**

Update `.env.local`:
```
VITE_API_URL=https://smartrent-backend.vercel.app/api
GEMINI_API_KEY=your_gemini_api_key
```

2. **Deploy Frontend**
```bash
cd ..
vercel
```

Follow prompts:
- Set up and deploy? **Y**
- Which scope? Choose your account
- Link to existing project? **N**
- Project name? **smartrent-frontend**
- Directory? **./** (press Enter)
- Override settings? **N**

3. **Add Environment Variables**
```bash
vercel env add VITE_API_URL
```
Paste: `https://smartrent-backend.vercel.app/api`

```bash
vercel env add GEMINI_API_KEY
```
Paste your Gemini API key

4. **Deploy to Production**
```bash
vercel --prod
```

5. **Your App is Live!**
   - You'll get a URL like: `https://smartrent-frontend.vercel.app`
   - Open it in your browser!

---

## Option 2: Render (All-in-One)

**Best for:** Single platform for everything, free tier available

### Step 1: Set Up MongoDB Atlas
Follow the same MongoDB Atlas setup from Option 1, Step 1.

### Step 2: Deploy to Render

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub (recommended)

2. **Push Code to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

3. **Deploy Backend**
   - Go to Render Dashboard
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name:** smartrent-backend
     - **Root Directory:** backend
     - **Environment:** Node
     - **Build Command:** `npm install && npm run build`
     - **Start Command:** `npm start`
     - **Instance Type:** Free

4. **Add Environment Variables (Backend)**
   - Click "Environment" tab
   - Add:
     - `MONGODB_URI` = Your MongoDB Atlas connection string
     - `MONGODB_DB_NAME` = smartrent
     - `PORT` = 3002

5. **Deploy Frontend**
   - Click "New +" → "Static Site"
   - Connect your GitHub repository
   - Configure:
     - **Name:** smartrent-frontend
     - **Build Command:** `npm install && npm run build`
     - **Publish Directory:** dist

6. **Add Environment Variables (Frontend)**
   - Click "Environment" tab
   - Add:
     - `VITE_API_URL` = https://smartrent-backend.onrender.com/api
     - `GEMINI_API_KEY` = your_gemini_api_key

7. **Your App is Live!**
   - Frontend URL: `https://smartrent-frontend.onrender.com`

---

## Option 3: Railway

**Best for:** Very simple deployment, $5/month credit free

### Step 1: Set Up MongoDB Atlas
Follow the same MongoDB Atlas setup from Option 1, Step 1.

### Step 2: Deploy to Railway

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Install Railway CLI**
```bash
npm install -g @railway/cli
```

3. **Login**
```bash
railway login
```

4. **Deploy Backend**
```bash
cd backend
railway init
railway up
```

5. **Add Environment Variables**
```bash
railway variables set MONGODB_URI="your_mongodb_connection_string"
railway variables set MONGODB_DB_NAME="smartrent"
railway variables set PORT="3002"
```

6. **Get Backend URL**
```bash
railway domain
```
Save this URL!

7. **Deploy Frontend**
```bash
cd ..
railway init
railway up
```

8. **Add Frontend Environment Variables**
```bash
railway variables set VITE_API_URL="https://your-backend-url.railway.app/api"
railway variables set GEMINI_API_KEY="your_gemini_api_key"
```

9. **Your App is Live!**
```bash
railway domain
```

---

## Option 4: Heroku + MongoDB Atlas

**Best for:** Traditional deployment, well-documented

### Step 1: Set Up MongoDB Atlas
Follow the same MongoDB Atlas setup from Option 1, Step 1.

### Step 2: Deploy to Heroku

1. **Create Heroku Account**
   - Go to https://heroku.com
   - Sign up for free

2. **Install Heroku CLI**
   - Download from https://devcenter.heroku.com/articles/heroku-cli

3. **Login**
```bash
heroku login
```

4. **Create Backend App**
```bash
cd backend
heroku create smartrent-backend
```

5. **Add Environment Variables**
```bash
heroku config:set MONGODB_URI="your_mongodb_connection_string"
heroku config:set MONGODB_DB_NAME="smartrent"
heroku config:set PORT="3002"
```

6. **Create Procfile**
Create `backend/Procfile`:
```
web: npm start
```

7. **Deploy Backend**
```bash
git init
git add .
git commit -m "Deploy backend"
heroku git:remote -a smartrent-backend
git push heroku main
```

8. **Create Frontend App**
```bash
cd ..
heroku create smartrent-frontend
```

9. **Add Buildpack**
```bash
heroku buildpacks:set heroku/nodejs
```

10. **Add Environment Variables**
```bash
heroku config:set VITE_API_URL="https://smartrent-backend.herokuapp.com/api"
heroku config:set GEMINI_API_KEY="your_gemini_api_key"
```

11. **Deploy Frontend**
```bash
git init
git add .
git commit -m "Deploy frontend"
heroku git:remote -a smartrent-frontend
git push heroku main
```

---

## 🔧 Post-Deployment Checklist

After deploying, verify:

- [ ] Backend health check works: `https://your-backend-url/health`
- [ ] Frontend loads without errors
- [ ] Can create a house
- [ ] Can add rooms
- [ ] Can update payments
- [ ] Data persists after refresh

## 🐛 Common Deployment Issues

### CORS Errors
**Problem:** Frontend can't connect to backend

**Solution:** Update backend CORS settings in `backend/src/server.ts`:
```typescript
app.use(cors({
  origin: ['https://your-frontend-url.com', 'http://localhost:3000'],
  credentials: true
}));
```

### Environment Variables Not Working
**Problem:** App can't connect to MongoDB

**Solution:** 
- Verify environment variables are set correctly
- Check for typos in variable names
- Restart the deployment after adding variables

### Build Fails
**Problem:** Deployment fails during build

**Solution:**
- Check build logs for specific errors
- Ensure all dependencies are in `package.json`
- Verify Node.js version compatibility

### MongoDB Connection Fails
**Problem:** Can't connect to MongoDB Atlas

**Solution:**
- Verify connection string is correct
- Check Network Access allows 0.0.0.0/0
- Verify database user has correct permissions
- Check password doesn't have special characters (or URL encode them)

---

## 📞 Need Help?

If you encounter issues:
1. Check the deployment platform's logs
2. Verify all environment variables are set
3. Test backend health endpoint
4. Check browser console for frontend errors

## 🎉 Success!

Once deployed, your SmartRent application will be accessible from anywhere in the world!

Share your deployment URL and start managing your rental properties online! 🏠
