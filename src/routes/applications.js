const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { validateApplication, validateApplicationUpdate } = require('../validators/applications');
const { NotFoundError } = require('../errors');

const router = express.Router();

// GET /applications - List all applications (protected)
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.*, u.name as user_name, j.title as job_title
       FROM applications a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN jobs j ON a.job_id = j.id
       ORDER BY a.created_at DESC`
    );
    return res.status(200).json({
      status: 'success',
      data: { applications: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /applications/user/:userId - Applications by user (protected) - must be before /:id
router.get('/user/:userId', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.params;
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

// GET /applications/job/:jobId - Applications by job (protected) - must be before /:id
router.get('/job/:jobId', authMiddleware, async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const result = await pool.query(
      `SELECT a.*, u.name as user_name
       FROM applications a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.job_id = $1
       ORDER BY a.created_at DESC`,
      [jobId]
    );
    return res.status(200).json({
      status: 'success',
      data: { applications: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /applications/:id - Get application detail (protected)
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT a.*, u.name as user_name, j.title as job_title
       FROM applications a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN jobs j ON a.job_id = j.id
       WHERE a.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError('Application not found');
    }
    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// POST /applications - Apply for job (protected)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    validateApplication(req.body);
    const { job_id, cover_letter, status, user_id: bodyUserId } = req.body;
    const user_id = bodyUserId || req.user.id;
    const id = `application-${nanoid(16)}`;

    await pool.query(
      'INSERT INTO applications (id, user_id, job_id, cover_letter, status) VALUES ($1, $2, $3, $4, $5)',
      [id, user_id, job_id, cover_letter || null, status || 'pending']
    );

    return res.status(201).json({
      status: 'success',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /applications/:id - Update application (protected)
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await pool.query('SELECT id FROM applications WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      throw new NotFoundError('Application not found');
    }

    const { status, cover_letter } = req.body;
    const fields = [];
    const values = [];
    let idx = 1;

    if (status !== undefined) { fields.push(`status = $${idx++}`); values.push(status); }
    if (cover_letter !== undefined) { fields.push(`cover_letter = $${idx++}`); values.push(cover_letter); }
    fields.push(`updated_at = NOW()`);

    values.push(id);
    await pool.query(
      `UPDATE applications SET ${fields.join(', ')} WHERE id = $${idx}`,
      values
    );

    return res.status(200).json({
      status: 'success',
      message: 'Application updated successfully',
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /applications/:id - Delete application (protected)
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM applications WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      throw new NotFoundError('Application not found');
    }
    return res.status(200).json({
      status: 'success',
      message: 'Application deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
