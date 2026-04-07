import { Router } from 'express'
import { listCars, getCar, createCar } from '../controllers/car.controller.js'
import { authRequired } from '../middleware/auth.js'

const router = Router()

router.get('/', listCars)
router.get('/:id', getCar)

router.post('/', authRequired, createCar)

export default router
