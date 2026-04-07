import { StatusCodes } from 'http-status-codes'
import User from '../models/User.js'
import Activity from '../models/Activity.js'

export async function listUsers (req, res, next) {
  try {
    const { page = 1, limit = 10, sort = '-createdAt', q } = req.query
    const filter = {}
    if (q) filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } }
    ]
    const total = await User.countDocuments(filter)
    const items = await User.find(filter, '-passwordHash').sort(sort.split(',').join(' ')).skip((page - 1) * limit).limit(limit).lean()
    res.json({ total, page, pages: Math.ceil(total / limit), items })
  } catch (err) { next(err) }
}

export async function getActivities (req, res, next) {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query
    const total = await Activity.countDocuments({})
    const items = await Activity.find({}).populate('actor', 'name email').sort(sort.split(',').join(' ')).skip((page - 1) * limit).limit(limit).lean()
    res.json({ total, page, pages: Math.ceil(total / limit), items })
  } catch (err) { next(err) }
}
