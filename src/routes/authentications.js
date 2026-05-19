const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
const { validateLogin, validateRefresh } = require('../validators/authentications');
const { AuthenticationError, ValidationError } = require('../errors');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /authentications - Login
router.post('/', async (req, res, next) => {
  try {
    validateLogin(req.body);
    const { email, password } = req.body;

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      throw new AuthenticationError('Invalid email or password');
    }

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    const accessToken = jwt.sign(
      { id: user.id },
      process.env.ACCESS_TOKEN_KEY,
      { expiresIn: '3h' }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.REFRESH_TOKEN_KEY
    );

    // Store refresh token in DB
    const tokenId = `auth-${nanoid(16)}`;
    await pool.query(
      'INSERT INTO authentications (id, token) VALUES ($1, $2)',
      [tokenId, refreshToken]
    );

    return res.status(200).json({
      status: 'success',
      data: { accessToken, refreshToken },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /authentications - Refresh token
router.put('/', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new ValidationError('refreshToken is required');

    // Verify refresh token signature
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
    } catch (e) {
      throw new ValidationError('Invalid refresh token');
    }

    // Check token exists in DB
    const result = await pool.query('SELECT id FROM authentications WHERE token = $1', [refreshToken]);
    if (result.rows.length === 0) {
      throw new ValidationError('Refresh token not found');
    }

    const accessToken = jwt.sign(
      { id: decoded.id },
      process.env.ACCESS_TOKEN_KEY,
      { expiresIn: '3h' }
    );

    return res.status(200).json({
      status: 'success',
      data: { accessToken },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /authentications - Logout
router.delete('/', authMiddleware, async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new ValidationError('refreshToken is required');

    const result = await pool.query('DELETE FROM authentications WHERE token = $1', [refreshToken]);
    if (result.rowCount === 0) {
      throw new ValidationError('Refresh token not found');
    }

    return res.status(200).json({
      status: 'success',
      message: 'Logout successful',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
