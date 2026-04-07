import { StatusCodes } from 'http-status-codes'
import Favorite from '../models/Favorite.js'
import Car from '../models/Car.js'

export async function addFavorite (req, res, next) {
  try {
    const { carId } = req.body
    const car = await Car.findById(carId).lean()
    if (!car) return res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid carId' })
    const fav = await Favorite.create({ user: req.user.id, car: carId })
    res.status(StatusCodes.CREATED).json(fav)
  } catch (err) { next(err) }
}

export async function listFavorites (req, res, next) {
  try {
    const items = await Favorite.find({ user: req.user.id }).populate('car', 'brand model price year').lean()
    res.json(items)
  } catch (err) { next(err) }
}

export async function removeFavorite (req, res, next) {
  try {
    const { id } = req.params
    await Favorite.findOneAndDelete({ _id: id, user: req.user.id })
    res.json({ ok: true })
  } catch (err) { next(err) }
}
