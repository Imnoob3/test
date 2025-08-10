const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const numberFromEnv = (name, fallback) => {
  const value = process.env[name];
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(__dirname, '..', 'uploads');

module.exports = {
  port: numberFromEnv('PORT', 4000),
  sessionSecret: process.env.SESSION_SECRET || 'change-me-please',
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || '',
  watermarkText: process.env.WATERMARK_TEXT || 'samipchapagain.com.np',
  siteBaseUrl: process.env.SITE_BASE_URL || 'http://localhost:4000',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:4000')
    .split(',')
    .map((s) => s.trim()),
  rateLimitMax: numberFromEnv('RATE_LIMIT_MAX', 30),
  uploadsDir,
  paths: {
    uploads: uploadsDir,
    assets: path.join(uploadsDir, 'assets'),
    generated: path.join(uploadsDir, 'generated'),
    thumbnails: path.join(uploadsDir, 'thumbnails'),
    dataDir: path.join(__dirname, '..', 'data'),
    publicDir: path.join(__dirname, '..', 'public'),
  },
};


