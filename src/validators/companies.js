const Joi = require('joi');
const { ValidationError } = require('../errors');

const companySchema = Joi.object({
  name: Joi.string().required(),
  location: Joi.string().required(),
  description: Joi.string().optional().allow('', null),
});

const companyUpdateSchema = Joi.object({
  name: Joi.string().optional(),
  location: Joi.string().optional(),
  description: Joi.string().optional().allow('', null),
}).min(1);

const validateCompany = (payload) => {
  const { error } = companySchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

const validateCompanyUpdate = (payload) => {
  const { error } = companyUpdateSchema.validate(payload);
  if (error) throw new ValidationError(error.details[0].message);
};

module.exports = { validateCompany, validateCompanyUpdate };
