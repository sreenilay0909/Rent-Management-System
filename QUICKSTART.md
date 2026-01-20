# Quick Start Guide

## Prerequisites

You need MongoDB installed and running. Choose one option:

### Option 1: Local MongoDB (Recommended for Development)

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install and start MongoDB service
3. MongoDB will run on `mongodb://localhost:27017` by default

**Mac (with Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### Option 2: MongoDB Atlas (Cloud - Free Tier Available)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
5. Update `backend/.env` with your connection string

## Installation & Running

### 1. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Configure Environment Variables

The `.env` files are already created with default values:

**backend/.env** (already configured for local MongoDB):
```
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=smartrent
PORT=3001
```

**If using MongoDB Atlas**, update `backend/.env`:
```
MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/
MONGODB_DB_NAME=smartrent
PORT=3001
```

**.env.local** (already configured):
```
VITE_API_URL=http://localhost:3001/api
```

### 3. Start the Application

**Option A: Run both frontend and backend together (Recommended)**
```bash
npm run dev:all
```

**Option B: Run separately in two terminals**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
npm run dev
```

### 4. Access the Application

Open your browser to: **http://localhost:5173** (or the port shown in terminal)

The backend API runs on: **http://localhost:3001**

## Data Migration

If you have existing data in localStorage:
1. The app will automatically detect it when you first load
2. A popup will ask if you want to migrate to MongoDB
3. Click "Migrate Data" to transfer your data
4. Your localStorage data will be cleared after successful migration

## Troubleshooting

### "Failed to connect to MongoDB"
- Make sure MongoDB is running
- Check your connection string in `backend/.env`
- For local MongoDB: ensure the service is started
- For Atlas: verify your connection string and network access settings

### "Port 3001 is already in use"
- Another app is using port 3001
- Change the PORT in `backend/.env` to a different number (e.g., 3002)
- Update `VITE_API_URL` in `.env.local` to match

### Frontend can't connect to backend
- Ensure backend is running (check Terminal 1)
- Verify `VITE_API_URL` in `.env.local` matches your backend URL
- Check browser console for specific error messages

### Migration not working
- Ensure backend is running and connected to MongoDB
- Check browser console for errors
- Verify you have data in localStorage (F12 → Application → Local Storage)

## Testing the API

You can test the backend API directly:

```bash
# Health check
curl http://localhost:3001/health

# Get all houses
curl http://localhost:3001/api/houses

# Create a house
curl -X POST http://localhost:3001/api/houses \
  -H "Content-Type: application/json" \
  -d '{"name":"Test House","totalRoomsAllowed":5}'
```

## Next Steps

- Add houses and rooms through the UI
- Track rent payments
- Add tenant information and notes
- All data is automatically saved to MongoDB!
