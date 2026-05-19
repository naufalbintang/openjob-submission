const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { NotFoundError } = require('../errors');

// This router handles /jobs/:jobId/bookmark routes
const router = express.Router({ mergeParams: true });

// POST /jobs/:jobId/bookmark - Create bookmark (protected)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;
    const id = `bookmark-${nanoid(16)}`;

    await pool.query(
      'INSERT INTO bookmarks (id, user_id, job_id) VALUES ($1, $2, $3)',
      [id, userId, jobId]
    );

    return res.status(201).json({
      status: 'success',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
});

// GET /jobs/:jobId/bookmark/:id - Get bookmark by ID (protected)
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { jobId, id } = req.params;
    const result = await pool.query(
      `SELECT b.*, j.title as job_title
       FROM bookmarks b
       LEFT JOIN jobs j ON b.job_id = j.id
       WHERE b.id = $1 AND b.job_id = $2`,
      [id, jobId]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError('Bookmark not found');
    }
    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /jobs/:jobId/bookmark - Delete bookmark by user and job (protected)
router.delete('/', authMiddleware, async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'DELETE FROM bookmarks WHERE job_id = $1 AND user_id = $2',
      [jobId, userId]
    );

    if (result.rowCount === 0) {
      throw new NotFoundError('Bookmark not found');
    }

    return res.status(200).json({
      status: 'success',
      message: 'Bookmark deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
