import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import schoolRoutes from './routes/school.routes.js';
import savedSchoolRoutes from './routes/savedSchool.routes.js';
import schoolNoteRoutes from './routes/schoolNote.routes.js';
import healthRoutes from './routes/health.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;
const CONTEXT_PATH = process.env.CONTEXT_PATH || '/api';

// Middleware
app.use(cors({
  origin: process.env.CORS_ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize PostgreSQL and seed tables from CSV so saved-school and notes endpoints work
import { initDatabase } from './config/database.js';
import { loadAllData, syncDatabase } from './services/csvDataService.js';

(async () => {
  try {
    await initDatabase();
    await loadAllData();
    await syncDatabase();
  } catch (err) {
    console.error("Startup failed:", err);
  }
})();

// Routes
app.use(`${CONTEXT_PATH}/health`, healthRoutes);
app.use(`${CONTEXT_PATH}/auth`, authRoutes);
app.use(`${CONTEXT_PATH}/schools`, schoolRoutes);
app.use(`${CONTEXT_PATH}/saved-schools`, savedSchoolRoutes);
app.use(`${CONTEXT_PATH}/notes`, schoolNoteRoutes);

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}${CONTEXT_PATH}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
