require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'local-development-secret-change-before-deploying';
}

const app = express();
app.set('trust proxy', 1); // Render sits behind a proxy; needed for per-IP rate limiting
const origins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((o) => o.trim().replace(/\/$/, ''));

app.use(helmet());
app.use(cors({ origin: origins }));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, message: { message: 'Too many requests. Try again in a few minutes' } }));
if (process.env.MONGO_URI) {
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/posts', require('./routes/postRoutes'));
} else {
  process.stderr.write('MONGO_URI not set; using the built-in local in-memory API\n');
  app.use('/api/auth', require('./routes/mockRoutes').auth);
  app.use('/api/posts', require('./routes/mockRoutes').posts);
}
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(require('./middleware/errorHandler'));

const start = () => app.listen(process.env.PORT || 5000);

if (process.env.MONGO_URI) {
  connectDB()
    .then(start)
    .catch((err) => {
      process.stderr.write(`Database connection failed: ${err.message}\n`);
      process.exit(1);
    });
} else {
  start();
}
