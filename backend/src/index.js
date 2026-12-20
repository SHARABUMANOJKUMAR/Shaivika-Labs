import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env, getMissingFirebaseVars, isFirebaseConfigured } from './config/env.js';
import { firebaseInitError } from './config/firebase.js';
import { errorHandler } from './middleware/errorHandler.js';

import healthRoutes from './routes/health.js';
import statsRoutes from './routes/stats.js';
import dashboardRoutes from './routes/dashboard.js';
import ideasRoutes from './routes/ideas.js';
import applicationsRoutes from './routes/applications.js';
import communityRoutes from './routes/community.js';
import notificationsRoutes from './routes/notifications.js';
import contactRoutes from './routes/contact.js';
import eventsRoutes from './routes/events.js';
import learningRoutes from './routes/learning.js';
import profileRoutes from './routes/profile.js';
import adminRoutes from './routes/admin.js';
import filesRoutes from './routes/files.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, '../uploads');

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: env.frontendUrl.split(',').map((u) => u.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: { error: 'Too many submissions from this IP. Please try again shortly.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', apiLimiter);
app.use('/api/admin/login', authLimiter);
app.use('/api/contact', writeLimiter);
app.use('/api/applications', writeLimiter);

app.use('/api/health', healthRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ideas', ideasRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/files', filesRoutes);

app.get('/', (_req, res) => {
  res.json({
    name: 'Shaivika Labs API',
    status: 'running',
    database: 'firebase-firestore',
    firebaseConfigured: isFirebaseConfigured(),
  });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use(errorHandler);

if (!process.env.VERCEL) {
  process.on('unhandledRejection', (reason) => {
    console.error('[Unhandled Rejection]', reason);
  });
  process.on('uncaughtException', (err) => {
    console.error('[Uncaught Exception]', err);
  });

  app.listen(env.port, () => {
    console.log(`\n🚀 Shaivika Labs API server running on http://localhost:${env.port}`);
    if (!isFirebaseConfigured()) {
      console.warn(
        `⚠️  Firebase not yet configured. Missing backend env vars: ${getMissingFirebaseVars().join(', ')}`
      );
      console.warn('   Copy backend/.env.example to backend/.env and add your Firebase service account credentials.\n');
    } else if (firebaseInitError) {
      console.error(`❌ Firebase init warning: ${firebaseInitError}\n`);
    } else {
      console.log('✅ Firebase Admin & Cloud Firestore initialized.\n');
    }
  });
}

export default app;
