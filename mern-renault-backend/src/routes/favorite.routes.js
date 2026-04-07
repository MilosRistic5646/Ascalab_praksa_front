import { Router } from 'express'
import validate from '../middleware/validate.js'
import { requireAuth } from '../middleware/auth.js'
import { addFavorite, listFavorites, removeFavorite } from '../controllers/favorite.controller.js'
import Joi from 'joi'

const router = Router()

router.get('/', requireAuth(['user', 'admin']), listFavorites)
router.post('/', requireAuth(['user', 'admin']), validate({ body: Joi.object({ carId: Joi.string().hex().length(24).required() }) }), addFavorite)
router.delete('/:id', requireAuth(['user', 'admin']), validate({ params: Joi.object({ id: Joi.string().hex().length(24).required() }) }), removeFavorite)

export default router
