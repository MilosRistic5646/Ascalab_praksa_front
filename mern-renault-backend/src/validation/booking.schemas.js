import Joi from 'joi'

export const createBookingSchema = {
  body: Joi.object({
    carId: Joi.string().hex().length(24).required(),
    scheduledAt: Joi.date().iso().greater('now').required(),
    note: Joi.string().allow('')
  })
}

export const updateBookingStatusSchema = {
  params: Joi.object({ id: Joi.string().hex().length(24).required() }),
  body: Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'cancelled').required()
  })
}

export const bookingListQuerySchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().default('-createdAt'),
    status: Joi.string().valid('pending', 'confirmed', 'cancelled')
  })
}
