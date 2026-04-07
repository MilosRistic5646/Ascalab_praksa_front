import Joi from 'joi'

export const createAdSchema = {
  body: Joi.object({
    title: Joi.string().min(3).max(80).required(),
    carId: Joi.string().hex().length(24).required(),
    price: Joi.number().min(0).required()
  })
}

export const updateAdSchema = {
  params: Joi.object({ id: Joi.string().hex().length(24).required() }),
  body: Joi.object({
    title: Joi.string().min(3).max(80),
    price: Joi.number().min(0),
    status: Joi.string().valid('active', 'sold', 'archived')
  }).min(1)
}

export const adListingQuerySchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().default('-createdAt'),
    status: Joi.string().valid('active', 'sold', 'archived'),
    q: Joi.string().allow('')
  })
}
