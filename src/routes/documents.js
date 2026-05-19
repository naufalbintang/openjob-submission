const express = require('express');
const path = require('path');
const fs = require('fs');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const { NotFoundError } = require('../errors');

const router = express.Router();

// GET /documents - Get all documents (public)
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, user_id, filename, url, created_at FROM documents ORDER BY created_at DESC');
    return res.status(200).json({
      status: 'success',
      data: { documents: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /documents/:id - Get document by ID (public)
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT id, user_id, filename, url, created_at FROM documents WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      throw new NotFoundError('Document not found');
    }
    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// POST /documents - Upload document (protected, multipart/form-data)
router.post('/', authMiddleware, upload.single('document'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'failed', message: 'No document file uploaded' });
    }

    const userId = req.user.id;
    const id = `document-${nanoid(16)}`;
    const filename = req.file.originalname;
    const url = `/uploads/${req.file.filename}`;

    await pool.query(
      'INSERT INTO documents (id, user_id, filename, url) VALUES ($1, $2, $3, $4)',
      [id, userId, filename, url]
    );

    return res.status(201).json({
      status: 'success',
      data: { id, filename, url },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /documents/:id - Delete document (protected)
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM documents WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      throw new NotFoundError('Document not found');
    }

    // Delete file from disk
    const filePath = path.join(__dirname, '../../', result.rows[0].url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await pool.query('DELETE FROM documents WHERE id = $1', [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Document deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
