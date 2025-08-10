const express = require('express');
const path = require('path');
const multer = require('multer');
const { ensureAuthenticated } = require('../middleware/auth');
const { paths } = require('../config');
const { ensureDir } = require('../utils/store');

ensureDir(paths.assets);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, paths.assets);
  },
  filename: function (req, file, cb) {
    const safeName = Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_');
    cb(null, safeName);
  },
});

const upload = multer({ storage });

const router = express.Router();

router.post('/upload', ensureAuthenticated, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const filename = req.file.filename;
  const urlPath = `/uploads/assets/${filename}`;
  res.json({ filename, url: urlPath });
});

module.exports = router;


