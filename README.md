# SmartRent - Advanced Rental Manager

A modern rental property management application with MongoDB integration for persistent data storage.

## Features

- Manage multiple houses and rooms
- Track rent payments and tenant information
- MongoDB database for reliable data persistence
- Automatic data migration from localStorage
- Responsive design for mobile and desktop

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)

## Environment Variables

### Backend (.env in backend/ directory)

```
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=smartrent
PORT=3001
```

For MongoDB Atlas, use your connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
```

### Frontend (.env.local in root directory)

```
VITE_API_URL=http://localhost:3001/api
GEMINI_API_KEY=your_gemini_api_key_here
```

## Installation

1. Install frontend dependencies:
```bash
npm install
```

2. Install backend dependencies:
```bash
cd backend
npm install
cd ..
```

3. Set up environment variables:
   - Copy `backend/.env.example` to `backend/.env` and configure MongoDB connection
   - Update `.env.local` in the root directory with your API URL

## Running the Application

### Development Mode

1. Start MongoDB (if running locally):
```bash
mongod
```

2. Start the backend server:
```bash
cd backend
npm run dev
```

3. In a new terminal, start the frontend:
```bash
npm run dev
```

4. Open your browser to `http://localhost:5173`

### Production Build

1. Build the backend:
```bash
cd backend
npm run build
npm start
```

2. Build the frontend:
```bash
npm run build
npm run preview
```

## Data Migration

If you have existing data in localStorage, the application will automatically detect it and offer to migrate it to MongoDB when you first load the app with the backend running.

## API Endpoints

### Houses
- `GET /api/houses` - Get all houses
- `POST /api/houses` - Create a new house
- `GET /api/houses/:id` - Get a specific house
- `PUT /api/houses/:id` - Update a house
- `DELETE /api/houses/:id` - Delete a house

### Rooms
- `POST /api/houses/:houseId/rooms` - Add a room
- `PUT /api/houses/:houseId/rooms/:roomId` - Update a room
- `PUT /api/houses/:houseId/rooms/:roomId/payment` - Update payment status
- `PUT /api/houses/:houseId/rooms/:roomId/notes` - Update room notes
- `DELETE /api/houses/:houseId/rooms/:roomId` - Delete a room

### Migration
- `POST /api/migrate` - Migrate localStorage data to MongoDB

## Tech Stack

### Frontend
- React 19
- TypeScript
- Vite
- Lucide React (icons)

### Backend
- Node.js
- Express
- MongoDB
- TypeScript

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── db.ts              # Database connection
│   │   ├── server.ts          # Express server
│   │   ├── routes/
│   │   │   ├── houses.ts      # House & room endpoints
│   │   │   └── migrate.ts     # Migration endpoint
│   │   ├── models/
│   │   │   └── schemas.ts     # Data validation
│   │   └── middleware/
│   │       └── errorHandler.ts
│   ├── package.json
│   └── tsconfig.json
├── src/
│   ├── components/            # React components
│   ├── services/
│   │   └── api.ts            # API client
│   ├── App.tsx               # Main app component
│   └── types.ts              # TypeScript types
├── package.json
└── README.md
```

## Troubleshooting

### Backend won't start
- Ensure MongoDB is running
- Check that environment variables are set correctly in `backend/.env`
- Verify the MongoDB connection string is correct

### Frontend can't connect to backend
- Ensure the backend is running on port 3001
- Check that `VITE_API_URL` in `.env.local` matches your backend URL
- Verify CORS is enabled in the backend

### Migration not working
- Ensure you have data in localStorage (check browser DevTools)
- Verify the backend migration endpoint is accessible
- Check browser console for error messages

## License

MIT





deployment ---



STEP 1 — Backend
cd backend
npm run build        
vercel --prod


STEP 2 — Frontend
cd ../frontend
vercel --prod



https://smartrent-frontend-beta.vercel.app/