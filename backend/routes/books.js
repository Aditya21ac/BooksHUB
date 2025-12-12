// backend/routes/books.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// config from env (change MAX_UPLOAD_MB in backend/.env or here)
const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB || 200); // default 200 MB

// Ensure upload dir exists
const uploadDir = path.join(__dirname, '..', UPLOAD_DIR);
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Multer storage config (local disk)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.floor(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.pdf';
    cb(null, `${unique}${ext}`);
  }
});

// File filter: accept only PDFs (mime + extension)
function fileFilter(req, file, cb) {
  const isPdfMime = file.mimetype === 'application/pdf';
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isPdfExt = ext === '.pdf';
  if (isPdfMime && isPdfExt) cb(null, true);
  else cb(new Error('Only PDF files are allowed'));
}

// Limits
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024 } // bytes
});

// Helper to remove file safely
function safeUnlink(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log('Removed file:', filePath);
    }
  } catch (err) {
    console.error('Failed to remove file:', filePath, err);
  }
}

// --- Routes ---

// GET /api/books  — list all books
router.get('/', (req, res) => {
  db.all('SELECT id, title, original_name, mime, size, uploaded_at FROM books ORDER BY uploaded_at DESC', [], (err, rows) => {
    if (err) {
      console.error('DB error on GET /api/books:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// POST /api/books  — upload a PDF (field name: "pdf")
router.post('/', upload.single('pdf'), (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'PDF file is required' });

  const title = (req.body.title || file.originalname).trim();

  const stmt = `INSERT INTO books(title, filename, original_name, mime, size) VALUES (?, ?, ?, ?, ?)`;
  db.run(stmt, [title, file.filename, file.originalname, file.mimetype, file.size], function(err) {
    if (err) {
      console.error('DB insert error:', err);
      // remove saved file on disk to avoid orphaned files
      const filePath = path.join(uploadDir, file.filename);
      safeUnlink(filePath);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }

    // successful insert — return inserted row
    db.get('SELECT id, title, original_name, mime, size, uploaded_at FROM books WHERE id = ?', [this.lastID], (err2, row) => {
      if (err2) {
        console.error('DB select-after-insert error:', err2);
        return res.status(500).json({ error: err2.message });
      }
      res.status(201).json(row);
    });
  });
});

// GET /api/books/:id/download  — download file
router.get('/:id/download', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM books WHERE id = ?', [id], (err, book) => {
    if (err) {
      console.error('DB error on download:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (!book) return res.status(404).json({ error: 'Not found' });

    const filePath = path.join(uploadDir, book.filename);
    if (!fs.existsSync(filePath)) return res.status(410).json({ error: 'File no longer available' });

    res.download(filePath, book.original_name);
  });
});

module.exports = router;
