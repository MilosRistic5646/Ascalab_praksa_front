import { Router } from 'express'
import validate from '../middleware/validate.js'
import { requireAuth } from '../middleware/auth.js'
import { createBooking, listAllBookings, listMyBookings, updateBookingStatus } from '../controllers/booking.controller.js'
import { createBookingSchema, bookingListQuerySchema, updateBookingStatusSchema } from '../validation/booking.schemas.js'

const router = Router()

router.post('/', requireAuth(['user', 'admin']), validate(createBookingSchema), createBooking)
router.get('/me', requireAuth(['user', 'admin']), validate(bookingListQuerySchema), listMyBookings)
router.get('/', requireAuth(['admin']), validate(bookingListQuerySchema), listAllBookings)
router.patch('/:id/status', requireAuth(['admin']), validate(updateBookingStatusSchema), updateBookingStatus)

export default router
