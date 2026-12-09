import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seedData.js';
import authRoutes from './routes/auth.js';
import folderRoutes from './routes/folders.js';
import progressRoutes from './routes/progress.js';
import adminRoutes from './routes/admin.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);

/* ----------------------------- middleware ----------------------------- */
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server / curl requests (no origin) and configured apps.
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));

// Tiny request logger (no extra dependency).
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} — ${duration}ms`);
  });
  next();
});

/* -------------------------------- routes -------------------------------- */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'DevJourney API',
    time: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

/* ----------------------------- error handler ----------------------------- */
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  console.error('❌', err.message);
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    console.error(err.stack);
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource id.' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'That record already exists.' });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Something went wrong on the server.',
  });
});

/* --------------------------------- start --------------------------------- */
async function start() {
  await connectDB();

  if (process.env.SEED_ON_START !== 'false') {
    try {
      await seedDatabase();
    } catch (error) {
      console.error('Seed warning:', error.message);
    }
  }

  app.listen(PORT, () => {
    console.log('');
    console.log('🚀 DevJourney API is running');
    console.log(`   http://localhost:${PORT}/api/health`);
    console.log(`   Student app → http://localhost:5173`);
    console.log(`   Admin app   → http://localhost:5174`);
    console.log('');
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});
