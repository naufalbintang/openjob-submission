const express = require('express');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /profile - Get logged-in user profile (protected)
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'User not found' });
    }

    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// GET /profile/applications - Get my applications (protected)
router.get('/applications', authMiddleware, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT a.*, j.title as job_title, c.name as company_name
       FROM applications a
       LEFT JOIN jobs j ON a.job_id = j.id
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      status: 'success',
      data: { applications: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /profile/bookmarks - Get my bookmarks (protected)
router.get('/bookmarks', authMiddleware, async (req, res, next) => {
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
