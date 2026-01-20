# 🚀 Quick Deployment Checklist

## Before You Start

- [ ] Your app works locally (tested on http://localhost:3000)
- [ ] You have a GitHub account
- [ ] You have your Gemini API key

---

## Easiest Method: Vercel + MongoDB Atlas

### Part 1: Database (5 minutes)

1. [ ] Go to https://www.mongodb.com/cloud/atlas
2. [ ] Sign up (free)
3. [ ] Create a FREE cluster
4. [ ] Create database user:
   - Username: `smartrent-user`
   - Password: (autogenerate and SAVE IT!)
5. [ ] Network Access: Allow 0.0.0.0/0
6. [ ] Get connection string:
   - Click "Connect" → "Connect your application"
   - Copy the string
   - Replace `<password>` with your actual password
   - Add `/smartrent` at the end
   - **SAVE THIS STRING!**

Example: `mongodb+srv://smartrent-user:MyPassword123@cluster0.xxxxx.mongodb.net/smartrent`

---

### Part 2: Deploy Backend (5 minutes)

1. [ ] Install Vercel CLI:
```bash
npm install -g vercel
```

2. [ ] Login to Vercel:
```bash
vercel login
```

3. [ ] Deploy backend:
```bash
cd backend
vercel
```

Answer the prompts:
- Set up and deploy? → **Y**
- Link to existing project? → **N**
- Project name? → **smartrent-backend**
- Override settings? → **N**

4. [ ] Add environment variables:
```bash
vercel env add MONGODB_URI
```
(Paste your MongoDB connection string)

```bash
vercel env add MONGODB_DB_NAME
```
(Type: `smartrent`)

```bash
vercel env add PORT
```
(Type: `3002`)

5. [ ] Deploy to production:
```bash
vercel --prod
```

6. [ ] **SAVE YOUR BACKEND URL!**
   - Example: `https://smartrent-backend.vercel.app`

---

### Part 3: Deploy Frontend (5 minutes)

1. [ ] Update `.env.local` with your backend URL:
```
VITE_API_URL=https://YOUR-BACKEND-URL.vercel.app/api
GEMINI_API_KEY=your_gemini_api_key
```

2. [ ] Go back to root directory:
```bash
cd ..
```

3. [ ] Deploy frontend:
```bash
vercel
```

Answer the prompts:
- Set up and deploy? → **Y**
- Link to existing project? → **N**
- Project name? → **smartrent-frontend**
- Override settings? → **N**

4. [ ] Add environment variables:
```bash
vercel env add VITE_API_URL
```
(Paste: `https://YOUR-BACKEND-URL.vercel.app/api`)

```bash
vercel env add GEMINI_API_KEY
```
(Paste your Gemini API key)

5. [ ] Deploy to production:
```bash
vercel --prod
```

6. [ ] **YOUR APP IS LIVE!**
   - You'll get a URL like: `https://smartrent-frontend.vercel.app`
   - Open it in your browser!

---

## Testing Your Deployment

1. [ ] Open your frontend URL
2. [ ] Check browser console (F12) - no errors?
3. [ ] Try creating a house
4. [ ] Try adding a room
5. [ ] Refresh the page - data still there?

✅ **Success!** Your app is deployed!

---

## Troubleshooting

### "Cannot connect to backend"
- Check your `VITE_API_URL` is correct
- Verify backend is deployed: visit `https://your-backend-url.vercel.app/health`

### "MongoDB connection failed"
- Check your MongoDB connection string
- Verify password is correct (no special characters)
- Check Network Access allows 0.0.0.0/0

### "Build failed"
- Check the error message in Vercel dashboard
- Ensure all dependencies are installed
- Try building locally first: `npm run build`

---

## 🎉 You're Done!

Your SmartRent app is now live and accessible from anywhere!

**Share your URL:** `https://your-app.vercel.app`

---

## Next Steps

- [ ] Set up a custom domain (optional)
- [ ] Enable automatic deployments from GitHub
- [ ] Monitor your app in Vercel dashboard
- [ ] Check MongoDB Atlas for data

Need more help? Check `DEPLOYMENT.md` for detailed guides!
