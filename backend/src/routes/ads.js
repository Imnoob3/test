const express = require('express');

const router = express.Router();

// Demo-only: confirm ad watched and return a token the client can pass to /api/generate to remove watermark
router.post('/confirm', (req, res) => {
  const { adWatched } = req.body || {};
  if (!adWatched) return res.status(400).json({ error: 'adWatched must be true' });
  // In real integration, verify via provider webhooks or signed tokens.
  return res.json({ verified: true, adToken: 'demo-verified', expiresInSeconds: 600 });
});

module.exports = router;


