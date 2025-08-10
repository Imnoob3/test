const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const helmet = require('helmet');
const { ensureDir } = require('./utils/store');
const config = require('./config');

const app = express();

// Ensure directories exist
ensureDir(config.paths.uploads);
ensureDir(config.paths.assets);
ensureDir(config.paths.generated);
ensureDir(config.paths.thumbnails);
ensureDir(config.paths.dataDir);
ensureDir(config.paths.publicDir);

app.set('trust proxy', 1);
app.use(helmet());

app.use(express.json({ limit: '2mb' }));

// CORS
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true); // allow same-origin/no-origin
    if (config.allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

// Sessions
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

// Static serving of uploads and admin
app.use('/uploads', express.static(config.paths.uploads));
app.use('/admin', express.static(path.join(config.paths.publicDir, 'admin')));

// Serve site static files from project root so frontend and API share origin
app.use('/', express.static(path.join(__dirname, '..', '..')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/templates', require('./routes/templates'));
app.use('/api/assets', require('./routes/assets'));
app.use('/api/generate', require('./routes/generate'));
app.use('/api/ads', require('./routes/ads'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

const port = config.port;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});


