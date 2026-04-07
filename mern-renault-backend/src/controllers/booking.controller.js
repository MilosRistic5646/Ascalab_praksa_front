import { StatusCodes } from 'http-status-codes'
import Booking from '../models/Booking.js'
import Car from '../models/Car.js'

export async function createBooking (req, res, next) {
  try {
    const { carId, scheduledAt, note } = req.body
    const car = await Car.findById(carId).lean()
    if (!car) return res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid carId' })
    const booking = await Booking.create({
      user: req.user.id,
      car: carId,
      scheduledAt,
      note
    })
    res.status(StatusCodes.CREATED).json(booking)
  } catch (err) { next(err) }
}

export async function listMyBookings (req, res, next) {
  try {
    const { page = 1, limit = 10, sort = '-createdAt', status } = req.query
    const filter = { user: req.user.id }
    if (status) filter.status = status
    const total = await Booking.countDocuments(filter)
    const items = await Booking.find(filter).populate('car', 'brand model').sort(sort.split(',').join(' ')).skip((page - 1) * limit).limit(limit).lean()
    res.json({ total, page, pages: Math.ceil(total / limit), items })
  } catch (err) { next(err) }
}

export async function listAllBookings (req, res, next) {
  try {
    const { page = 1, limit = 10, sort = '-createdAt', status } = req.query
    const filter = {}
    if (status) filter.status = status
    const total = await Booking.countDocuments(filter)
    const items = await Booking.find(filter).populate('car user', 'brand model name email').sort(sort.split(',').join(' ')).skip((page - 1) * limit).limit(limit).lean()
    res.json({ total, page, pages: Math.ceil(total / limit), items })
  } catch (err) { next(err) }
}

export async function updateBookingStatus (req, res, next) {
  try {
    const b = await Booking.findById(req.params.id)
    if (!b) return res.status(StatusCodes.NOT_FOUND).json({ error: 'Booking not found' })
    const updated = await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
    res.json(updated)
  } catch (err) { next(err) }
}
