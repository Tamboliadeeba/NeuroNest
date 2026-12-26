require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const app = express();
app.set('trust proxy', 1); // real visitor address when hosted behind a proxy

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET is missing. Create server/.env (see .env.example).');
  process.exit(1);
}

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.get('/uploads/:id', async (req, res) => {
  try {
    const image = await require('./models/Image').findById(req.params.id);
    if (!image) return res.sendStatus(404);
    res.set('X-Content-Type-Options', 'nosniff').type(image.contentType).send(image.data);
  } catch {
    res.sendStatus(404);
  }
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/public', require('./routes/public'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/reminders', require('./routes/reminders'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/ai', require('./routes/ai'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'NeuroNest API' }));

// In production, this server also serves the built website
const clientDist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api|uploads).*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/neuronest';

const connect = async () => {
  if (process.env.DEMO_MODE !== 'true') return mongoose.connect(MONGODB_URI);
  // Always the temporary database here, never a real one: seeding erases data
  await mongoose.connect(await require('./demo').start());
  await require('./seed')();
  console.log('🧪 Demo mode: data is erased when the server restarts');
};

connect()
  .then(() => {
    console.log('✅ Connected to MongoDB'); // never log the URI: it holds the password
    app.listen(PORT, () => {
      console.log(`🚀 NeuroNest API running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;
