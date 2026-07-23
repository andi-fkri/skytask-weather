import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import authRoutes from './routes/authRoutes';
import taskRoutes from './routes/taskRoutes';
import weatherRoutes from './routes/weatherRoutes';
import { errorHandler } from './middlewares/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../public')));

// Mount API routes (supports both /auth & /api/auth and /tasks & /api/tasks per technical test spec)
app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);

app.use('/tasks', taskRoutes);
app.use('/api/tasks', taskRoutes);

app.use('/api/weather', weatherRoutes);

// Global Error Handler Middleware
app.use(errorHandler);

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Export app for unit testing
export default app;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`🚀 Task Manager API running on http://localhost:${PORT}`);
    console.log(`==================================================`);
  });
}
