const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { NotFoundError } = require('../errors');

const router = express.Router();

// GET /bookmarks - All bookmarks for logged-in user (protected)
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT b.*, j.title as job_title, c.name as company_name
       FROM bookmarks b
       LEFT JOIN jobs j ON b.job_id = j.id
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId]
    );
    return res.status(200).json({
      status: 'success',
      data: { bookmarks: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
