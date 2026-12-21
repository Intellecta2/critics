require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const contentRoutes = require('./routes/content.routes');

const app = express();
app.disable('x-powered-by');
const origins = ['https://critics-core.vercel.app', 'http://localhost:5173', 'http://127.0.0.1:5173',
  ...(process.env.FRONTEND_ORIGIN || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean)];
app.use(cors({ origin: origins, methods: ['GET', 'HEAD'] }));
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});

app.locals.ready = () => mongoose.connection.readyState === 1;
app.get('/', (_, res) => res.json({ service: 'Critics API', catalog: '/api/content' }));
app.get('/api/health', (_, res) => {
  res.set('Cache-Control', 'no-store').status(app.locals.ready() ? 200 : 503)
    .json({ status: app.locals.ready() ? 'ok' : 'unavailable', database: app.locals.ready() ? 'connected' : 'disconnected' });
});
app.use('/api/content', (req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.set('Allow', 'GET, HEAD').status(405).json({ error: 'Read only' });
  if (!app.locals.ready()) return res.set('Retry-After', '10').status(503).json({ error: 'Catalog temporarily unavailable' });
  next();
}, contentRoutes);
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error('Request failed', err.name);
  res.status(503).set('Retry-After', '10').json({ error: 'Catalog temporarily unavailable' });
});

// Retry initial failures. Once connected, the MongoDB driver handles reconnection.
async function connect(attempt = 0) {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is required');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB || 'critics',
      serverSelectionTimeoutMS: 6000, connectTimeoutMS: 6000, maxPoolSize: 8,
      autoIndex: false, autoCreate: false, bufferCommands: false
    });
    console.info('Catalog connected');
  } catch (error) {
    const delay = Math.min(60000, 2000 * 2 ** Math.min(5, attempt));
    console.error('Catalog connection failed', error.name, 'retrying in', delay / 1000, 'seconds');
    setTimeout(() => connect(attempt + 1), delay).unref();
  }
}

if (require.main === module) {
  const server = app.listen(Number(process.env.PORT || 3001), process.env.HOST || (process.env.RENDER ? "0.0.0.0" : "127.0.0.1"), () => console.info('Critics API listening'));
  connect();
  process.once('SIGTERM', () => server.close(() => mongoose.disconnect()));
}
module.exports = app;
