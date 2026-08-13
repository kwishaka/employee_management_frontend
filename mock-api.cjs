// Simple mock API for development (CommonJS)
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const app = express();
const upload = multer({ dest: 'uploads/' });
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const dbPath = path.join(dataDir, 'applications.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open SQLite database:', err);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trackingId TEXT UNIQUE,
      displayId TEXT,
      application TEXT,
      files TEXT,
      createdAt TEXT
    )
  `);
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => res.json({ status: 'mock api running' }));

app.post('/applications/submit', upload.any(), (req, res) => {
  try {
    let application = {};

    // application may be sent as a JSON body, a text field, or as a blob/file named 'application'
    if (req.body && req.body.application) {
      try {
        if (typeof req.body.application === 'object') {
          application = req.body.application;
        } else {
          application = JSON.parse(req.body.application);
        }
      } catch (e) {
        // try a tolerant parse for single-quoted JSON-ish payloads
        try {
          const tolerant = req.body.application.replace(/'/g, '"');
          application = JSON.parse(tolerant);
        } catch (e2) {
          application = {};
        }
      }
    } else if (req.files && req.files.length) {
      const appFile = req.files.find(f => f.fieldname === 'application');
      if (appFile) {
        const raw = fs.readFileSync(appFile.path, 'utf8');
        application = JSON.parse(raw);
      }
    }

    const trackingId = 'TRK' + Math.floor(Math.random() * 900000 + 100000);
    // generate an APP-XXXXXXXX display id (8 hex chars)
    const displayId = 'APP-' + (Math.floor(Math.random() * 0xffffffff) >>> 0).toString(16).padStart(8, '0').toUpperCase();
    const record = {
      trackingId,
      displayId,
      application,
      files: (req.files || []).map(f => ({ fieldname: f.fieldname, originalname: f.originalname, path: f.path })),
      createdAt: new Date().toISOString()
    };

    const filesJson = JSON.stringify(record.files);
    const applicationJson = JSON.stringify(application);
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO applications (trackingId, displayId, application, files, createdAt) VALUES (?, ?, ?, ?, ?)`,
        [trackingId, displayId, applicationJson, filesJson, record.createdAt],
        function (err) {
          if (err) {
            console.error('Failed to persist application to SQLite:', err);
            return reject(err);
          }
          console.log('Saved application:', trackingId);
          resolve();
        }
      );
    })
      .then(() => {
        console.log('Received application:', application.fullName || application.username || '(unknown)');
        return res.json({ success: true, trackingId, displayId });
      })
      .catch((persistErr) => {
        console.error('Failed to persist application:', persistErr);
        return res.status(500).json({ success: false, message: 'Failed to save submission' });
      });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ success: false, message: 'Invalid application payload' });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Mock API listening on http://localhost:${port}`));

// Return a stored application by trackingId
app.get('/applications/:id', (req, res) => {
  try {
    if (!fs.existsSync(appsFile)) return res.status(404).json({ success: false, message: 'Not found' });
    const raw = fs.readFileSync(appsFile, 'utf8');
    const apps = raw ? JSON.parse(raw) : [];
    const found = apps.find(a => a.trackingId === req.params.id);
    if (!found) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, application: found });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// List all stored applications (for dev)
app.get('/applications', (req, res) => {
  try {
    if (!fs.existsSync(appsFile)) return res.json({ success: true, applications: [] });
    const raw = fs.readFileSync(appsFile, 'utf8');
    const apps = raw ? JSON.parse(raw) : [];
    return res.json({ success: true, applications: apps });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});
