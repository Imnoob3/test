const fs = require('fs');
const path = require('path');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const contents = fs.readFileSync(filePath, 'utf8');
    if (!contents) return fallback;
    return JSON.parse(contents);
  } catch (err) {
    console.error('readJson error', filePath, err);
    return fallback;
  }
}

function writeJson(filePath, data) {
  try {
    ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('writeJson error', filePath, err);
  }
}

module.exports = {
  ensureDir,
  readJson,
  writeJson,
};


