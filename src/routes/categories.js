const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { validateCategory } = require('../validators/categories');
const { NotFoundError } = require('../errors');

const router = express.Router();

// GET /categories - List all categories (public)
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY created_at DESC');
    return res.status(200).json({
      status: 'success',
      data: { categories: result.rows },
    });
  } catch (err) {
    next(err);
  }
});

// GET /categories/:id - Get category by ID (public)
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      throw new NotFoundError('Category not found');
    }
    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// POST /categories - Create category (protected)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    validateCategory(req.body);
    const { name } = req.body;
    const id = `category-${nanoid(16)}`;

    await pool.query('INSERT INTO categories (id, name) VALUES ($1, $2)', [id, name]);

    return res.status(201).json({
      status: 'success',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /categories/:id - Update category (protected)
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    // Validate PUT payload first
    validateCategory(req.body);

    const { id } = req.params;
    const existing = await pool.query('SELECT id FROM categories WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      throw new NotFoundError('Category not found');
    }

    const { name } = req.body;
    await pool.query(
      'UPDATE categories SET name = $1, updated_at = NOW() WHERE id = $2',
      [name, id]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Category updated successfully',
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /categories/:id - Delete category (protected)
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM categories WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      throw new NotFoundError('Category not found');
    }
    return res.status(200).json({
      status: 'success',
      message: 'Category deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;