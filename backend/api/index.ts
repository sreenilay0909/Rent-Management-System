import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectToDatabase } from '../src/db.js';
import housesRouter from '../src/routes/houses.js';
import usersRouter from '../src/routes/users.js';
import migrateRouter from '../src/routes/migrate.js';
import { errorHandler, notFoundHandler } from '../src/middleware/errorHandler.js';

dotenv.config();

const app = express();

// CORS Configuration
app.use(cors({
  origin: [
    'https://smartrent-frontend-beta.vercel.app',
    'https://smartrent-frontend.vercel.app',
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id']
}));

app.use(express.json());

// Database connection middleware
let isDbConnected = false;

app.use(async (req, res, next) => {
  if (!isDbConnected) {
    try {
      console.log('Connecting to MongoDB...');
      console.log('MONGODB_URI exists:', !!process.env.MONGODB_URI);
      console.log('MONGODB_DB_NAME:', process.env.MONGODB_DB_NAME);
      
      await connectToDatabase();
      isDbConnected = true;
      console.log('MongoDB connected successfully');
    } catch (err) {
      console.error('MongoDB connection failed:', err);
      return res.status(500).json({ 
        error: 'Database connection failed',
        message: err instanceof Error ? err.message : 'Unknown error'
      });
    }
  }
  next();
});

// Routes
app.get('/', (_req, res) => {
  res.json({ status: 'Backend is running' });
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/houses', housesRouter);
app.use('/api/users', usersRouter);
app.use('/api/migrate', migrateRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

