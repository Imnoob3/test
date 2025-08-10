const express = require('express');
const path = require('path');
const { ensureAuthenticated } = require('../middleware/auth');
const { readJson, writeJson } = require('../utils/store');
const { paths } = require('../config');

const router = express.Router();

const templatesFile = path.join(paths.dataDir, 'templates.json');
const styleFile = path.join(paths.dataDir, 'style.json');

function getTemplates() {
  return readJson(templatesFile, []);
}

function saveTemplates(templates) {
  writeJson(templatesFile, templates);
}

// Public list
router.get('/', (req, res) => {
  const templates = getTemplates();
  res.json({ templates });
});

// Public detail
router.get('/:id', (req, res) => {
  const templates = getTemplates();
  const tpl = templates.find((t) => t.id === req.params.id);
  if (!tpl) return res.status(404).json({ error: 'Not found' });
  res.json({ template: tpl });
});

// Admin: create
router.post('/', ensureAuthenticated, (req, res) => {
  const { id, name, description, category, canvaTemplateId, backgroundAssetFilename } = req.body || {};
  if (!id || !name) return res.status(400).json({ error: 'Missing id or name' });
  const templates = getTemplates();
  if (templates.some((t) => t.id === id)) return res.status(409).json({ error: 'ID already exists' });
  const created = {
    id,
    name,
    description: description || '',
    category: category || 'general',
    canvaTemplateId: canvaTemplateId || '',
    backgroundAssetFilename: backgroundAssetFilename || '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  templates.push(created);
  saveTemplates(templates);
  res.json({ template: created });
});

// Admin: update
router.put('/:id', ensureAuthenticated, (req, res) => {
  const templates = getTemplates();
  const idx = templates.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const prev = templates[idx];
  const { name, description, category, canvaTemplateId, backgroundAssetFilename } = req.body || {};
  const updated = {
    ...prev,
    name: name ?? prev.name,
    description: description ?? prev.description,
    category: category ?? prev.category,
    canvaTemplateId: canvaTemplateId ?? prev.canvaTemplateId,
    backgroundAssetFilename: backgroundAssetFilename ?? prev.backgroundAssetFilename,
    updatedAt: Date.now(),
  };
  templates[idx] = updated;
  saveTemplates(templates);
  res.json({ template: updated });
});

// Admin: delete
router.delete('/:id', ensureAuthenticated, (req, res) => {
  const templates = getTemplates();
  const next = templates.filter((t) => t.id !== req.params.id);
  if (next.length === templates.length) return res.status(404).json({ error: 'Not found' });
  saveTemplates(next);
  res.json({ ok: true });
});

// Admin: get/update style config
router.get('/admin/style', ensureAuthenticated, (req, res) => {
  const style = readJson(styleFile, {
    defaultFont: 'FONT_SANS_32_WHITE',
    primaryColor: '#ffffff',
    secondaryColor: '#ff6b9d',
    logoAssetFilename: '',
    textPositions: {
      name1: { x: 100, y: 100 },
      name2: { x: 100, y: 160 },
      loveScore: { x: 100, y: 220 },
      date: { x: 100, y: 280 },
    },
  });
  res.json({ style });
});

router.post('/admin/style', ensureAuthenticated, (req, res) => {
  const style = req.body || {};
  writeJson(styleFile, style);
  res.json({ style });
});

module.exports = router;


