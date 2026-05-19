const express = require('express');
const bcrypt = require('bcrypt');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const { validateUser } = require('../validators/users');
const { NotFoundError, ConflictError } = require('../errors');

const router = express.Router();

// POST /users - Register
router.post('/', async (req, res, next) => {
  try {
    validateUser(req.body);
    const { name, email, password, role = 'user' } = req.body;

    // Check email uniqueness
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      throw new ConflictError('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = `user-${nanoid(16)}`;

    await pool.query(
      'INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, $5)',
      [id, name, email, hashedPassword, role]
    );

    return res.status(201).json({
      status: 'success',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
});

// GET /users/:id - Get user by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError('User not found');
    }
    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
