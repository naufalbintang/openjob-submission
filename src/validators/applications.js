const Joi = require('joi');
const { ValidationError } = require('../errors');

const applicationSchema = Joi.object({
  user_id: Joi.string().optional(),
  job_id: Joi.string().required(),
  cover_letter: Joi.string().optional().allow('', null),
  status: Joi.string().valid('pending', 'accepted', 'rejected', 'reviewed').optional(),
});

const applicationUpdateSchema = Joi.object({
  status: Joi.string().valid('pending', 'accepted', 'rejected', 'reviewed').optional(),
  cover_letter: Joi.string().optional().allow('', null),
}).min(1);

const validateApplication = (payload) => {
  const { error } = applicationSchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

const validateApplicationUpdate = (payload) => {
  const { error } = applicationUpdateSchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

module.exports = { validateApplication, validateApplicationUpdate };
