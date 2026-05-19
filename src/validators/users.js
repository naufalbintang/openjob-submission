const Joi = require('joi');
const { ValidationError } = require('../errors');

const userSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('user', 'admin').optional(),
});

const validateUser = (payload) => {
  const { error } = userSchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

module.exports = { validateUser };
