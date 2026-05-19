const Joi = require('joi');
const { ValidationError } = require('../errors');

const categorySchema = Joi.object({
  name: Joi.string().min(1).required(),
});

const validateCategory = (payload) => {
  const { error } = categorySchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

module.exports = { validateCategory };
