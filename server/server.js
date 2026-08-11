const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// Initialize database
connectDB();

const app = express();

// Security Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for flexible external video/image embeds
  crossOriginEmbedderPolicy: false
}));

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiter for APIs
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, error: 'Too many requests from this IP, please try again later.' }
});
app.use('/api', apiLimiter);

// API Routes
app.use('/api/videos', require('./routes/videos'));
app.use('/api/collaborations', require('./routes/collaborations'));
app.use('/api/contacts', require('./routes/contacts'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/sheets', require('./routes/sheets')); // Google Sheets Sync

// Serve Static Frontend Client Files
const clientDir = path.join(__dirname, '../client');
app.use(express.static(clientDir));

// Friendly html route fallbacks
app.get('/media-kit', (req, res) => {
  res.sendFile(path.join(clientDir, 'media-kit.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(clientDir, 'admin.html'));
});

// Fallback index.html for SPA-style page routing
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const pagePath = path.join(clientDir, req.path.endsWith('.html') ? req.path : `${req.path}.html`);
  res.sendFile(pagePath, (err) => {
    if (err) {
      res.sendFile(path.join(clientDir, 'index.html'));
    }
  });
});

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  ======================================================
  🎬 CINEMATIC KNOWLEDGE PLATFORM SERVER RUNNING
  ======================================================
  📍 Local Server:   http://localhost:${PORT}
  📍 Admin Portal:   http://localhost:${PORT}/admin
  📍 API Endpoint:   http://localhost:${PORT}/api/videos
  ======================================================
  `);
});
