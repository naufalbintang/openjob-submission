const Joi = require('joi');
const { ValidationError } = require('../errors');

const jobSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().optional().allow('', null),
  job_type: Joi.string().optional().allow('', null),
  experience_level: Joi.string().optional().allow('', null),
  location_type: Joi.string().optional().allow('', null),
  location_city: Joi.string().optional().allow('', null),
  salary_min: Joi.number().optional().allow(null),
  salary_max: Joi.number().optional().allow(null),
  is_salary_visible: Joi.boolean().optional(),
  status: Joi.string().optional(),
  company_id: Joi.string().required(),
  category_id: Joi.string().required(),
});

const jobUpdateSchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().optional().allow('', null),
  job_type: Joi.string().optional().allow('', null),
  experience_level: Joi.string().optional().allow('', null),
  location_type: Joi.string().optional().allow('', null),
  location_city: Joi.string().optional().allow('', null),
  salary_min: Joi.number().optional().allow(null),
  salary_max: Joi.number().optional().allow(null),
  is_salary_visible: Joi.boolean().optional(),
  status: Joi.string().optional(),
  company_id: Joi.string().optional(),
  category_id: Joi.string().optional(),
}).min(1);

const validateJob = (payload) => {
  const { error } = jobSchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

const validateJobUpdate = (payload) => {
  const { error } = jobUpdateSchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

module.exports = { validateJob, validateJobUpdate };
