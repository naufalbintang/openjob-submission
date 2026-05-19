const { NotFoundError, AuthenticationError, AuthorizationError, ValidationError, ConflictError } = require('../errors');

const errorHandler = (err, req, res, next) => {
  if (err instanceof ValidationError) {
    return res.status(400).json({ status: 'failed', message: err.message });
  }

  if (err instanceof AuthenticationError) {
    return res.status(401).json({ status: 'failed', message: err.message });
  }

  if (err instanceof AuthorizationError) {
    return res.status(403).json({ status: 'failed', message: err.message });
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json({ status: 'failed', message: err.message });
  }

  if (err instanceof ConflictError) {
    return res.status(409).json({ status: 'failed', message: err.message });
  }

  // Joi validation error
  if (err.isJoi) {
    return res.status(400).json({ status: 'failed', message: err.details[0].message });
  }

  // multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ status: 'failed', message: 'File size too large' });
  }

  console.error(err);
  return res.status(500).json({ status: 'error', message: 'Internal server error' });
};

module.exports = errorHandler;
