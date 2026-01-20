import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectToDatabase } from "./db.js";
import housesRouter from "./routes/houses.js";
import usersRouter from "./routes/users.js";
import migrateRouter from "./routes/migrate.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();

/* ======================================================
   ✅ CORS CONFIG (FIXES FRONTEND ERROR)
   ====================================================== */
app.use(
  cors({
    origin: [
      "http://localhost:3001",
      "http://localhost:5173",
      "https://smartrent-frontend-beta.vercel.app",
      "https://smartrent-frontend.vercel.app"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-user-id"]
  })
);

app.use(express.json());

/* ======================================================
   ✅ DATABASE CONNECTION (SERVERLESS SAFE)
   ====================================================== */
let isDbConnected = false;

app.use(async (_req, _res, next) => {
  if (!isDbConnected) {
    try {
      await connectToDatabase();
      isDbConnected = true;
    } catch (err) {
      console.error("MongoDB connection failed:", err);
      return next(err);
    }
  }
  next();
});

/* ======================================================
   ✅ ROUTES
   ====================================================== */
app.get("/", (_req, res) => {
  res.json({ status: "Backend is running" });
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/houses", housesRouter);
app.use("/api/users", usersRouter);
app.use("/api/migrate", migrateRouter);

/* ======================================================
   ✅ ERROR HANDLING (MUST BE LAST)
   ====================================================== */
app.use(notFoundHandler);
app.use(errorHandler);

/* ======================================================
   ✅ LOCAL DEVELOPMENT SERVER
   ====================================================== */
const PORT = process.env.PORT || 3002;

// Only start server if not in serverless environment (Vercel)
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
  });
}

/* ======================================================
   ✅ EXPORT FOR VERCEL (CRITICAL)
   ====================================================== */
export default app;
