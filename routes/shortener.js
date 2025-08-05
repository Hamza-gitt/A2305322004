const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const dbPath = path.join(__dirname, '../data/db.json');

const loadDb = () => {
  const data = fs.readFileSync(dbPath);
  return JSON.parse(data);
};

const saveDb = (db) => {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
};

router.post('/shorten', (req, res) => {
  const { originalUrl, customCode, expiresIn } = req.body;
  const db = loadDb();

  if (!originalUrl) {
    return res.status(400).json({ error: 'originalUrl is required' });
  }

  const shortCode = customCode || uuidv4().slice(0, 6);

  if (db[shortCode]) {
    return res.status(409).json({ error: 'Shortcode already exists' });
  }

  const expirationTime = expiresIn
    ? Date.now() + expiresIn * 60 * 1000
    : null;

  db[shortCode] = {
    originalUrl,
    createdAt: Date.now(),
    expiresAt: expirationTime,
    clicks: 0,
    logs: []
  };

  saveDb(db);

  res.json({ shortCode, shortUrl: `http://localhost:3000/${shortCode}` });
});

router.get('/:code', (req, res) => {
  const { code } = req.params;
  const db = loadDb();

  const entry = db[code];

  if (!entry) {
    return res.status(404).send('Short URL not found');
  }

  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    return res.status(410).send('Link expired');
  }

  entry.clicks += 1;
  entry.logs.push({
    time: new Date().toISOString(),
    referrer: req.get('Referrer') || 'direct',
    ip: req.ip
  });

  saveDb(db);

  res.redirect(entry.originalUrl);
});

router.get('/shorturls/:code', (req, res) => {
  const { code } = req.params;
  const db = loadDb();

  const entry = db[code];

  if (!entry) {
    return res.status(404).json({ error: 'Shortcode not found' });
  }

  res.json({
    shortCode: code,
    originalUrl: entry.originalUrl,
    createdAt: entry.createdAt,
    expiresAt: entry.expiresAt,
    totalClicks: entry.clicks,
    clickLogs: entry.logs
  });
});

module.exports = router;
