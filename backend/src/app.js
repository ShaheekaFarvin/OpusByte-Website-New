import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config.js';
import { isLocalDevOrigin, requireAuth, requireAdminOrigin } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/content.js';
import uploadRoutes from './routes/uploads.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const adminDist = path.resolve(__dirname, '../../admin/dist');
const allowedOrigins = new Set([env.ADMIN_URL, env.PUBLIC_URL, 'http://localhost:5174', 'http://localhost:5173']);
const adminCors = cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin) || isLocalDevOrigin(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
});
const publicContentCors = cors({ origin: true, credentials: false, methods: ['GET'] });

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      connectSrc: ["'self'", 'https://api.cloudinary.com'],
      imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com']
    }
  }
}));
app.use((req, res, next) => {
  if (req.method === 'GET' && /^\/api\/v1\/content\/[^/]+$/.test(req.path)) {
    return publicContentCors(req, res, next);
  }
  return adminCors(req, res, next);
});
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api/health', (req, res) => res.json({ data: { status: 'ok', database: req.app.locals.dbReady ? 'connected' : 'disconnected' } }));
app.use('/api/v1', requireAdminOrigin);
app.use('/api/v1', (req, res, next) => {
  if (!req.app.locals.dbReady) return res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'The content database is not connected.' } });
  next();
});
app.use('/api/v1/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin/content', requireAuth, contentRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/uploads', uploadRoutes);

app.use('/api', (req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API route was not found.' } }));

app.use(express.static(adminDist, { index: false, maxAge: env.NODE_ENV === 'production' ? '1h' : 0 }));
app.get('*', (req, res, next) => {
  if (req.method !== 'GET' || !req.accepts('html')) return next();
  res.sendFile(path.join(adminDist, 'index.html'), error => { if (error) next(); });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status || error.statusCode || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: { code: status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR', message: status >= 500 ? 'An unexpected server error occurred.' : error.message } });
});

export default app;
