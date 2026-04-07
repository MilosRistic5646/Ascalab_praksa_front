import Joi from 'joi'

export const createCarSchema = {
  body: Joi.object({
    brand: Joi.string().default('Renault'),
    model: Joi.string().required(),
    year: Joi.number().integer().min(1980).required(),
    price: Joi.number().min(0).required(),
    fuelType: Joi.string().valid('diesel', 'petrol', 'hybrid', 'electric').required(),
    transmission: Joi.string().valid('manual', 'automatic').required(),
    mileage: Joi.number().integer().min(0).default(0),
    images: Joi.array().items(Joi.string().uri()).default([]),
    description: Joi.string().allow(''),
    features: Joi.array().items(Joi.string()).default([]),
    isActive: Joi.boolean().default(true)
  })
}

export const updateCarSchema = {
  params: Joi.object({ id: Joi.string().hex().length(24).required() }),
  body: Joi.object({
    model: Joi.string(),
    year: Joi.number().integer().min(1980),
    price: Joi.number().min(0),
    fuelType: Joi.string().valid('diesel', 'petrol', 'hybrid', 'electric'),
    transmission: Joi.string().valid('manual', 'automatic'),
    mileage: Joi.number().integer().min(0),
    images: Joi.array().items(Joi.string().uri()),
    description: Joi.string().allow(''),
    features: Joi.array().items(Joi.string()),
    isActive: Joi.boolean()
  }).min(1)
}

export const listingQuerySchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().default('-createdAt'),
    minPrice: Joi.number().min(0),
    maxPrice: Joi.number().min(0),
    minYear: Joi.number().integer().min(1980),
    maxYear: Joi.number().integer().min(1980),
    fuelType: Joi.string().valid('diesel', 'petrol', 'hybrid', 'electric'),
    transmission: Joi.string().valid('manual', 'automatic'),
    q: Joi.string().allow('')
  })
}
