import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// --- Security & core middleware ---------------------------------------------
app.use(helmet());

// CORS — allow the configured client origin(s) and any vercel.app subdomains.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

// Ensure the main prod URLs are always allowed
const defaultAllowed = [
  'https://trackmygov.vercel.app',
  'https://trackmygov.sreeharim.site',
  'https://www.trackmygov.sreeharim.site'
];
defaultAllowed.forEach(url => {
  if (!allowedOrigins.includes(url)) {
    allowedOrigins.push(url);
  }
});

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser tools (no origin) and whitelisted origins.
      if (!origin) return callback(null, true);
      
      const isAllowed = allowedOrigins.includes(origin) || 
                        origin.endsWith('.vercel.app') || 
                        origin.startsWith('http://localhost:');
                        
      if (isAllowed) {
        return callback(null, true);
      }
      return callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Basic rate limiting to protect against abuse.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// --- Routes -----------------------------------------------------------------
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Welcome to the TrackMyGov API. See /api/health.' });
});

app.use('/api', routes);

// --- Error handling ---------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

export default app;
