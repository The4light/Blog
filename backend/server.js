// backend/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// Routes
const authExports = require('./routes/auth');
const postRoutes = require('./routes/post');
const commentRoutes = require('./routes/comment');
const userRoutes = require('./routes/user');
const sectionRoutes = require('./routes/section');
const notificationRoutes = require('./routes/notification');
const analyticsRoutes = require('./routes/analytics');
const laceRoutes = require('./routes/lace');
const searchRoutes = require('./routes/search');

// Jobs
const startScheduledPublishing = require('./jobs/publishScheduled');

const app = express();

// ✅ CORS — allow frontend origin
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// ✅ Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ✅ Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ✅ Routes
app.use('/api/auth', authExports.router);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/lace', laceRoutes);
app.use('/api/search', searchRoutes);

// ✅ Health check
app.get('/api/test', (req, res) => {
  res.json({ ok: true, message: 'Backend is running' });
});

// ✅ Text indexes
async function createTextIndexes() {
  try {
    await Promise.all([
      mongoose.connection.collection('posts').createIndex({ title: 'text', content: 'text' }),
      mongoose.connection.collection('laceposts').createIndex({ content: 'text' }),
      mongoose.connection.collection('sections').createIndex({ name: 'text', description: 'text' })
    ]);
    console.log('✅ Text search indexes created');
  } catch (err) {
    console.warn('⚠️ Text index creation failed (may already exist):', err.message);
  }
}

// ✅ Start server
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');

    await createTextIndexes();
    startScheduledPublishing(); // ✅ Start cron job

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌍 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
    });
  } catch (err) {
    console.error('❌ Startup error:', err.message);
    process.exit(1);
  }
})();