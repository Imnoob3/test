const express = require('express');
const path = require('path');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const Jimp = require('jimp');
const { readJson } = require('../utils/store');
const { paths, rateLimitMax, watermarkText, siteBaseUrl } = require('../config');

const router = express.Router();

const limiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Daily generation limit reached. Please try again tomorrow.' },
});

router.post('/', limiter, async (req, res) => {
  try {
    const {
      templateId,
      name1 = '',
      name2 = '',
      loveScore = '',
      date = '',
      format = 'png',
      preset = 'square',
      width,
      height,
      removeWatermark = false,
      adToken,
    } = req.body || {};

    if (!templateId) return res.status(400).json({ error: 'templateId is required' });
    const templates = readJson(path.join(paths.dataDir, 'templates.json'), []);
    const style = readJson(path.join(paths.dataDir, 'style.json'), {});
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return res.status(404).json({ error: 'Template not found' });

    // Size presets
    let outW = 1080, outH = 1080;
    if (preset === 'landscape') { outW = 1200; outH = 628; }
    if (preset === 'story') { outW = 720; outH = 1280; }
    if (Number(width) && Number(height)) { outW = Number(width); outH = Number(height); }

    // Background
    let bgImage;
    if (tpl.backgroundAssetFilename) {
      const bgPath = path.join(paths.assets, tpl.backgroundAssetFilename);
      bgImage = await Jimp.read(bgPath);
    } else {
      // Fallback gradient-like background using two colors
      bgImage = new Jimp(outW, outH, '#1a1a2e');
      const overlay = new Jimp(outW, outH, '#c4456988');
      bgImage.composite(overlay, 0, 0);
    }

    bgImage.resize(outW, outH);

    // Fonts
    const fontLarge = await Jimp.loadFont(Jimp.FONT_SANS_64_WHITE);
    const fontMedium = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE);
    const fontSmall = await Jimp.loadFont(Jimp.FONT_SANS_16_WHITE);

    // Compose text positions (use style positions if present)
    const positions = (style && style.textPositions) || {};
    const posName1 = positions.name1 || { x: 60, y: 80 };
    const posName2 = positions.name2 || { x: 60, y: 160 };
    const posScore = positions.loveScore || { x: 60, y: 240 };
    const posDate = positions.date || { x: 60, y: 320 };

    // Draw text
    const textName1 = `Name 1: ${name1}`;
    const textName2 = `Name 2: ${name2}`;
    const textScore = loveScore ? `Love Score: ${loveScore}%` : '';
    const textDate = date ? `Date: ${date}` : '';

    bgImage.print(fontLarge, posName1.x, posName1.y, textName1);
    bgImage.print(fontLarge, posName2.x, posName2.y, textName2);
    if (textScore) bgImage.print(fontMedium, posScore.x, posScore.y, textScore);
    if (textDate) bgImage.print(fontMedium, posDate.x, posDate.y, textDate);

    // Optional logo
    if (style && style.logoAssetFilename) {
      try {
        const logoPath = path.join(paths.assets, style.logoAssetFilename);
        const logo = await Jimp.read(logoPath);
        const logoWidth = Math.floor(outW * 0.15);
        const logoHeight = Math.floor((logo.bitmap.height / logo.bitmap.width) * logoWidth);
        logo.resize(logoWidth, logoHeight);
        bgImage.composite(logo, outW - logoWidth - 20, 20, { mode: Jimp.BLEND_SOURCE_OVER, opacitySource: 0.9 });
      } catch (err) {
        // ignore logo errors
      }
    }

    const shouldWatermark = !(removeWatermark && adToken === 'demo-verified');
    if (shouldWatermark) {
      // Semi-transparent bar at bottom-right
      const wmText = watermarkText || 'samipchapagain.com.np';
      const padding = 12;
      const barHeight = 50;
      const barWidth = Math.min(outW, 400);
      const bar = new Jimp(barWidth, barHeight, '#00000080');
      bgImage.composite(bar, outW - barWidth - padding, outH - barHeight - padding);
      bgImage.print(
        fontSmall,
        outW - barWidth - padding + 10,
        outH - barHeight - padding + 16,
        wmText
      );
    }

    const id = uuidv4();
    const ext = format === 'jpg' ? 'jpg' : 'png';
    const filename = `generated-${id}.${ext}`;
    const outPath = path.join(paths.generated, filename);
    await bgImage.quality(92).writeAsync(outPath);

    const url = `${siteBaseUrl}/uploads/generated/${filename}`;
    return res.json({ ok: true, imageUrl: url, filename });
  } catch (err) {
    console.error('generate error', err);
    return res.status(500).json({ error: 'Failed to generate image' });
  }
});

module.exports = router;


