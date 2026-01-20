import { MongoClient, Db } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

let db: Db | null = null;
let client: MongoClient | null = null;

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000; // 1 second

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function connectToDatabase(): Promise<Db> {
  // Return existing connection if available
  if (db && client) {
    try {
      await client.db().admin().ping();
      return db;
    } catch (error) {
      console.log('Existing connection failed, reconnecting...');
      db = null;
      client = null;
    }
  }

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME;

  if (!uri || !dbName) {
    throw new Error('MONGODB_URI and MONGODB_DB_NAME environment variables are required');
  }

  let retries = 0;
  let lastError: Error | null = null;

  while (retries < MAX_RETRIES) {
    try {
      console.log(`Attempting to connect to MongoDB (attempt ${retries + 1}/${MAX_RETRIES})...`);
      
      client = new MongoClient(uri, {
        maxPoolSize: 10,
        minPoolSize: 1,
        maxIdleTimeMS: 60000,
        serverSelectionTimeoutMS: 5000,
      });
      
      await client.connect();
      
      db = client.db(dbName);
      
      // Test the connection
      await db.command({ ping: 1 });
      
      console.log('Successfully connected to MongoDB');
      
      // Create indexes
      await createIndexes(db);
      
      return db;
    } catch (error) {
      lastError = error as Error;
      console.error(`MongoDB connection failed (attempt ${retries + 1}/${MAX_RETRIES}):`, error);
      
      retries++;
      
      if (retries < MAX_RETRIES) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, retries - 1); // Exponential backoff
        console.log(`Retrying in ${delay}ms...`);
        await sleep(delay);
      }
    }
  }

  throw new Error(`Failed to connect to MongoDB after ${MAX_RETRIES} attempts: ${lastError?.message}`);
}

async function createIndexes(db: Db): Promise<void> {
  try {
    const housesCollection = db.collection('houses');
    
    // Create index on house name
    await housesCollection.createIndex({ name: 1 });
    
    // Create index on tenant phone
    await housesCollection.createIndex({ 'rooms.tenantPhone': 1 });
    
    // Create index on createdAt for sorting
    await housesCollection.createIndex({ createdAt: -1 });
    
    console.log('Database indexes created successfully');
  } catch (error) {
    console.error('Error creating indexes:', error);
    // Don't throw - indexes are not critical for startup
  }
}

export function getDatabase(): Db {
  if (!db) {
    throw new Error('Database not initialized. Call connectToDatabase() first.');
  }
  return db;
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    db = null;
    client = null;
    console.log('MongoDB connection closed');
  }
}
