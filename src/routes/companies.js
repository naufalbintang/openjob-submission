const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { validateCompany, validateCompanyUpdate } = require('../validators/companies');
const { NotFoundError } = require('../errors');

const router = express.Router();

// GET /companies - List all companies (public)
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM companies ORDER BY created_at DESC');
    return res.status(200).json({
      status: 'success',
      data: { companies: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /companies/:id - Get company detail (public)
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM companies WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      throw new NotFoundError('Company not found');
    }
    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// POST /companies - Create company (protected)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    validateCompany(req.body);
    const { name, location, description } = req.body;
    const id = `company-${nanoid(16)}`;
    const userId = req.user.id;

    await pool.query(
      'INSERT INTO companies (id, name, location, description, user_id) VALUES ($1, $2, $3, $4, $5)',
      [id, name, location, description || null, userId]
    );

    return res.status(201).json({
      status: 'success',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /companies/:id - Update company (protected)
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await pool.query('SELECT id FROM companies WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      throw new NotFoundError('Company not found');
    }

    const { name, location, description } = req.body;
    const fields = [];
    const values = [];
    let idx = 1;

    if (name !== undefined) { fields.push(`name = $${idx++}`); values.push(name); }
    if (location !== undefined) { fields.push(`location = $${idx++}`); values.push(location); }
    if (description !== undefined) { fields.push(`description = $${idx++}`); values.push(description); }
    fields.push(`updated_at = NOW()`);

    if (fields.length === 1) {
      return res.status(200).json({ status: 'success', message: 'Company updated' });
    }

    values.push(id);
    await pool.query(
      `UPDATE companies SET ${fields.join(', ')} WHERE id = $${idx}`,
      values
    );

    return res.status(200).json({
      status: 'success',
      message: 'Company updated successfully',
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /companies/:id - Delete company (protected)
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM companies WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      throw new NotFoundError('Company not found');
    }
    return res.status(200).json({
      status: 'success',
      message: 'Company deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
