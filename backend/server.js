import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';

// Route imports
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';
import datasetRoutes from './routes/datasets.js';
import oceanRoutes from './routes/ocean.js';
import fisheriesRoutes from './routes/fisheries.js';
import biodiversityRoutes from './routes/biodiversity.js';
import mapRoutes from './routes/map.js';
import predictRoutes from './routes/predict.js';
import searchRoutes from './routes/search.js';
import taxonomyRoutes from './routes/taxonomy.js';
import dataRunsRoutes from './routes/dataRuns.js';
import systemLogsRoutes from './routes/systemLogs.js';
import dataApprovalsRoutes from './routes/dataApprovals.js';

// Middleware imports
import errorHandler from './middleware/errorHandler.js';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const httpServer = createServer(app);

const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = [
  ...configuredOrigins,
  'http://localhost:5173',
  'http://localhost:8080',
  'http://localhost:8081',
  'https://localhost:5173',
  'https://localhost:8081',
];

const isAllowedOrigin = (origin = '') =>
  allowedOrigins.includes(origin);

const corsOrigin = (origin, callback) => {
  if (!origin || isAllowedOrigin(origin)) {
    callback(null, true);
    return;
  }

  callback(new Error(`CORS blocked for origin: ${origin}`));
};

// Socket.io setup
const io = new Server(httpServer, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  },
});

// Make io accessible to routes
app.set('io', io);

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// Body parsers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check
app.get('/health', (req, res) => {
  const mongoConnected = mongoose.connection.readyState === 1;

  res.status(mongoConnected ? 200 : 503).json({
    status: mongoConnected ? 'ok' : 'degraded',
    services: {
      database: mongoConnected ? 'connected' : 'disconnected',
    },
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/datasets', datasetRoutes);
app.use('/api/v1/ocean-data', oceanRoutes);
app.use('/api/v1/fisheries-data', fisheriesRoutes);
app.use('/api/v1/biodiversity', biodiversityRoutes);
app.use('/api/v1/map-data', mapRoutes);
app.use('/api/v1/predict', predictRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/taxonomy', taxonomyRoutes);
app.use('/api/v1/data-runs', dataRunsRoutes);
app.use('/api/v1/system-logs', systemLogsRoutes);
app.use('/api/v1/data-approvals', dataApprovalsRoutes);

// Error handler
app.use(errorHandler);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-room', (room) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room: ${room}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Live data broadcast (every 15 seconds)
setInterval(() => {
  const liveData = {
    timestamp: new Date().toISOString(),
    vessels: Math.floor(Math.random() * 5) + 10,
    dataStreams: Math.floor(Math.random() * 2) + 3,
    temperature: (26 + Math.random() * 4).toFixed(1),
    salinity: (34 + Math.random() * 2).toFixed(1),
    activeStations: Math.floor(Math.random() * 3) + 8
  };
  io.emit('live-update', liveData);
}, 15000);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`🌊 Oceanus API running on port ${PORT}`);
  console.log(`📡 Socket.io ready for real-time updates`);
});

export { io };
