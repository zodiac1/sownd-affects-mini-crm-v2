/**
 * Main Express Server Entry Point
 * 
 * This file initializes and configures the Express server for the mini CRM application.
 * 
 * API Routes:
 * - GET  /api/hello - Health check endpoint
 * - GET  /api/person - List all people with pagination and filtering
 * - GET  /api/person/:id - Get a single person by ID
 * - POST /api/person - Create a new person
 * - PUT  /api/person/:id - Update an existing person
 * - DELETE /api/person/:id - Delete a person
 */

import express from 'express';
import { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import personRouter from './routes/person';
import { attachCsrfTokenToResponse } from './middleware/csrf';

const app = express();

// Security: Remove X-Powered-By header
app.disable('x-powered-by');

// Security: HTTP headers with helmet
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  noSniff: true,
  xssFilter: true,
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));

// Security: Enable gzip compression for responses
app.use(compression());

// Security: Configure CORS with specific origins
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000', 'http://localhost:3001'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, Postman, or same-origin)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// Security: Rate limiting to prevent brute force and DoS attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all routes
app.use(limiter);

// Security: Attach CSRF token to responses
app.use(attachCsrfTokenToResponse);

// Security: Limit request body size to prevent DoS
app.use(express.json({ limit: '1mb' }));

// Validate environment configuration at startup
function validateEnvironment() {
  const missingEnvVars = [];
  
  if (!process.env.ALLOWED_ORIGINS) {
    console.warn('⚠️  ALLOWED_ORIGINS not configured. Using default origins (localhost:3000, localhost:3001)');
  }
  
  if (!process.env.SQLITE_PATH) {
    console.warn('⚠️  SQLITE_PATH not configured. Using default (/backend/data/database.sqlite)');
  }
  
  return missingEnvVars.length === 0;
}

validateEnvironment();

// Health check endpoint
app.get('/api/hello', (req: Request, res: Response) => {
  res.json({ message: 'Hello from Node.js API backend!' });
});

// Person management routes
app.use('/api/person', personRouter);

const port = process.env.PORT || 3001;
const nodeEnv = process.env.NODE_ENV || 'development';

app.listen(port, () => {
  console.log(`
╔════════════════════════════════════════╗
║     API Backend Started Successfully   ║
╠════════════════════════════════════════╣
║ Port:        ${port}
║ Environment: ${nodeEnv}
║ CORS:        Configured
║ Helmet:      Enabled
║ Rate Limit:  Enabled
╚════════════════════════════════════════╝
  `);
});
