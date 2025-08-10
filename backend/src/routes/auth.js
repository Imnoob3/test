const express = require('express');
const bcrypt = require('bcryptjs');
const { adminUsername, adminPassword, adminPasswordHash } = require('../config');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Missing username or password' });
  }

  if (username !== adminUsername) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  let ok = false;
  if (adminPasswordHash) {
    ok = await bcrypt.compare(password, adminPasswordHash);
  } else if (adminPassword) {
    ok = password === adminPassword;
  }

  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  req.session.user = { username };
  return res.json({ ok: true, user: { username } });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

router.get('/me', (req, res) => {
  if (req.session && req.session.user) {
    return res.json({ user: req.session.user });
  }
  return res.status(401).json({ error: 'Unauthorized' });
});

module.exports = router;


