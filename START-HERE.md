# 🚀 START HERE - SmartRent MongoDB Integration

## Port Configuration
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3002  
- **MongoDB:** mongodb://localhost:27017

## Steps to Run

### 1. Make sure MongoDB is running

**Check if MongoDB is running:**
```bash
# Windows - check if service is running
sc query MongoDB

# Mac/Linux
ps aux | grep mongod
```

**If not running, start it:**
- **Windows:** Start "MongoDB" service from Services app
- **Mac:** `brew services start mongodb-community`
- **Linux:** `sudo systemctl start mongodb`

### 2. Stop any running servers

Press `Ctrl+C` in any terminals that are running the app.

### 3. Start Backend (Terminal 1)

```bash
cd backend
npm install
npm run dev
```

**You should see:**
```
Successfully connected to MongoDB
Database indexes created successfully
Server is running on http://localhost:3002
```

### 4. Start Frontend (Terminal 2)

Open a NEW terminal window:

```bash
npm run dev
```

**You should see:**
```
VITE v6.4.1  ready in XXX ms
➜  Local:   http://localhost:3000/
```

### 5. Open the App

Go to: **http://localhost:3000**

## ✅ What Should Happen

1. The app loads successfully
2. If you have localStorage data, you'll see a migration prompt
3. Click "Migrate Data" to move your data to MongoDB
4. Start using the app - all data now saves to MongoDB!

## ❌ Troubleshooting

### "Failed to connect to MongoDB"
- MongoDB is not running
- Start MongoDB service (see step 1)

### "Port 3000 is in use"
- Another app is using port 3000
- Close that app or change the port in `vite.config.ts`

### "Port 3002 is in use"  
- Another app is using port 3002
- Change PORT in `backend/.env` to 3003
- Update `VITE_API_URL` in `.env.local` to match

### Frontend shows 404 errors
- Backend is not running
- Check Terminal 1 - backend should be running
- Verify backend is on port 3002

### Can't see my data
- Check if migration prompt appeared
- Look in browser console (F12) for errors
- Verify backend is connected to MongoDB

## 🔧 Configuration Files

All configuration is already set up:

- `backend/.env` - Backend port (3002) and MongoDB connection
- `.env.local` - Frontend API URL (http://localhost:3002/api)
- `vite.config.ts` - Frontend port (3000)

## Need Help?

Check the full documentation in `QUICKSTART.md` or `README.md`
