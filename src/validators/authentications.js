const Joi = require('joi');
const { ValidationError } = require('../errors');

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const validateLogin = (payload) => {
  const { error } = loginSchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

const validateRefresh = (payload) => {
  const { error } = refreshSchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

module.exports = { validateLogin, validateRefresh };
