require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const { apiLimiter } = require('./middleware/rateLimit');
const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
app.set('trust proxy', 1);

// Cached MongoDB connection helper for both Vercel serverless & traditional Node server
let dbConnectPromise = null;
async function ensureDatabaseConnected() {
  if (mongoose.connection.readyState === 1) return;
  if (!dbConnectPromise) {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventvibe_hub';
    dbConnectPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: process.env.VERCEL ? 8000 : 2500 })
      .catch((err) => {
        dbConnectPromise = null;
        throw err;
      });
  }
  await dbConnectPromise;
}

// Security headers (allow cross-origin images for uploaded media)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        (process.env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Capture raw body for Razorpay Webhook HMAC verification while parsing JSON
app.use(
  express.json({
    limit: '5mb',
    verify: (req, res, buf) => {
      if (req.originalUrl && req.originalUrl.startsWith('/api/payment/webhook')) {
        req.rawBody = buf.toString('utf8');
      }
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure MongoDB connection is ready on serverless cold starts
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await ensureDatabaseConnected();
    next();
  } catch (err) {
    next(err);
  }
});

// Apply general rate limiter to API routes
app.use('/api', apiLimiter);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Mount Route Groups
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(422).json({ success: false, message: messages[0], errors: messages });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}. Please choose another.`,
    });
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventvibe_hub';

async function startServer() {
  try {
    await ensureDatabaseConnected();
    console.log(`[MongoDB] Connected to ${MONGODB_URI}`);
  } catch (err) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[MongoDB Connection Error]', err.message);
      process.exit(1);
    }
    console.warn(
      `[MongoDB] Local MongoDB not reachable (${err.message}). Starting embedded mongodb-memory-server for development...`
    );
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const memUri = mongod.getUri();
    await mongoose.connect(memUri);
    console.log(`[MongoDB] Embedded dev database running at ${memUri}`);
    const { seedDatabase } = require('./seed');
    await seedDatabase({ connect: false, disconnect: false });
  }

  app.listen(PORT, () => {
    console.log(`[Server] EventVibe Hub API running on http://localhost:${PORT}`);
  });
}

// Only start HTTP listener outside Vercel Serverless Functions
if (!process.env.VERCEL && require.main === module) {
  startServer().catch((err) => {
    console.error('[Startup Error]', err);
    process.exit(1);
  });
}

module.exports = app;

