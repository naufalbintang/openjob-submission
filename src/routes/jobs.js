const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { validateJob, validateJobUpdate } = require('../validators/jobs');
const { NotFoundError } = require('../errors');

const router = express.Router();

// GET /jobs - List all jobs with optional search (public)
router.get('/', async (req, res, next) => {
  try {
    const { title, 'company-name': companyName } = req.query;
    let query = `
      SELECT j.*, c.name as company_name, cat.name as category_name
      FROM jobs j
      LEFT JOIN companies c ON j.company_id = c.id
      LEFT JOIN categories cat ON j.category_id = cat.id
      WHERE 1=1
    `;
    const params = [];
    let idx = 1;

    if (title) {
      query += ` AND j.title ILIKE $${idx++}`;
      params.push(`%${title}%`);
    }
    if (companyName) {
      query += ` AND c.name ILIKE $${idx++}`;
      params.push(`%${companyName}%`);
    }

    query += ' ORDER BY j.created_at DESC';
    const result = await pool.query(query, params);
    return res.status(200).json({
      status: 'success',
      data: { jobs: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /jobs/company/:companyId - Jobs by company (public)
router.get('/company/:companyId', async (req, res, next) => {
  try {
    const { companyId } = req.params;
    const result = await pool.query(
      `SELECT j.*, c.name as company_name, cat.name as category_name
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       LEFT JOIN categories cat ON j.category_id = cat.id
       WHERE j.company_id = $1
       ORDER BY j.created_at DESC`,
      [companyId]
    );
    return res.status(200).json({
      status: 'success',
      data: { jobs: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /jobs/category/:categoryId - Jobs by category (public)
router.get('/category/:categoryId', async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const result = await pool.query(
      `SELECT j.*, c.name as company_name, cat.name as category_name
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       LEFT JOIN categories cat ON j.category_id = cat.id
       WHERE j.category_id = $1
       ORDER BY j.created_at DESC`,
      [categoryId]
    );
    return res.status(200).json({
      status: 'success',
      data: { jobs: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /jobs/:id - Get job detail (public)
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT j.*, c.name as company_name, cat.name as category_name
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       LEFT JOIN categories cat ON j.category_id = cat.id
       WHERE j.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError('Job not found');
    }
    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// POST /jobs - Create job (protected)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    validateJob(req.body);
    const {
      title, description, job_type, experience_level, location_type,
      location_city, salary_min, salary_max, is_salary_visible,
      status, company_id, category_id
    } = req.body;
    const id = `job-${nanoid(16)}`;

    await pool.query(
      `INSERT INTO jobs (
        id, title, description, job_type, experience_level, location_type,
        location_city, salary_min, salary_max, is_salary_visible, status,
        company_id, category_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        id, title, description || null, job_type || null, experience_level || null,
        location_type || null, location_city || null, salary_min || null,
        salary_max || null, is_salary_visible || false, status || 'open',
        company_id, category_id
      ]
    );

    return res.status(201).json({
      status: 'success',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /jobs/:id - Update job (protected)
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    // Validate PUT payload first
    validateJobUpdate(req.body);

    const { id } = req.params;
    const existing = await pool.query('SELECT id FROM jobs WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      throw new NotFoundError('Job not found');
    }

    const {
      title, description, job_type, experience_level, location_type,
      location_city, salary_min, salary_max, is_salary_visible,
      status, company_id, category_id
    } = req.body;
    const fields = [];
    const values = [];
    let idx = 1;

    if (title !== undefined) { fields.push(`title = $${idx++}`); values.push(title); }
    if (description !== undefined) { fields.push(`description = $${idx++}`); values.push(description); }
    if (job_type !== undefined) { fields.push(`job_type = $${idx++}`); values.push(job_type); }
    if (experience_level !== undefined) { fields.push(`experience_level = $${idx++}`); values.push(experience_level); }
    if (location_type !== undefined) { fields.push(`location_type = $${idx++}`); values.push(location_type); }
    if (location_city !== undefined) { fields.push(`location_city = $${idx++}`); values.push(location_city); }
    if (salary_min !== undefined) { fields.push(`salary_min = $${idx++}`); values.push(salary_min); }
    if (salary_max !== undefined) { fields.push(`salary_max = $${idx++}`); values.push(salary_max); }
    if (is_salary_visible !== undefined) { fields.push(`is_salary_visible = $${idx++}`); values.push(is_salary_visible); }
    if (status !== undefined) { fields.push(`status = $${idx++}`); values.push(status); }
    if (company_id !== undefined) { fields.push(`company_id = $${idx++}`); values.push(company_id); }
    if (category_id !== undefined) { fields.push(`category_id = $${idx++}`); values.push(category_id); }
    fields.push(`updated_at = NOW()`);

    values.push(id);
    await pool.query(
      `UPDATE jobs SET ${fields.join(', ')} WHERE id = $${idx}`,
      values
    );

    return res.status(200).json({
      status: 'success',
      message: 'Job updated successfully',
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /jobs/:id - Delete job (protected)
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM jobs WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      throw new NotFoundError('Job not found');
    }
    return res.status(200).json({
      status: 'success',
      message: 'Job deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;