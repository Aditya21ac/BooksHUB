require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');


const app = express();
const PORT = process.env.PORT || 4000;


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// mount routes
const booksRouter = require('./routes/books');
app.use('/api/books', booksRouter);


// static serving of uploads for viewing (optional — you can remove to force downloads)
const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
app.use('/uploads', express.static(path.join(__dirname, UPLOAD_DIR)));


app.get('/health', (req, res) => res.json({ status: 'ok' }));

const multer = require('multer');

// Multer + general error handler (should be AFTER routes)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors
    if (err.code === 'LIMIT_FILE_SIZE') {
      const maxMb = process.env.MAX_UPLOAD_MB || 200;
      return res.status(413).json({ error: `File too large. Max size is ${maxMb} MB.` });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    console.error('Unhandled error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
  next();
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));