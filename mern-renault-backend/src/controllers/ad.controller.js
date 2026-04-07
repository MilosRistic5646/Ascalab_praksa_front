import { StatusCodes } from 'http-status-codes'
import Ad from '../models/Ad.js'
import Car from '../models/Car.js'
import { resolveModelImage } from '../utils/images.js'

function toNumber (v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

function buildStableSort (sort) {
  let s = typeof sort === 'string' && sort.trim() ? sort.trim() : '-createdAt'
  s = s.split(',').join(' ')
  const hasId = /\b_id\b/.test(s)
  const hasCreated = /\bcreatedAt\b/.test(s)
  if (!hasId) {
    if (/\-createdAt\b/.test(s)) s += ' -_id'
    else if (hasCreated) s += ' _id'
    else s += ' -_id'
  }
  return s
}

export async function createAd (req, res, next) {
  try {
    const {
      carId,
      brand, model, year, fuelType, transmission, mileage, features, images,
      title, price
    } = req.body || {}

    let car = null

    if (carId) {
      car = await Car.findById(carId)
      if (!car) return res.status(StatusCodes.BAD_REQUEST).json({ error: 'carId not found' })
    } else {
      if (!brand || !model) {
        return res.status(StatusCodes.BAD_REQUEST).json({ error: 'brand and model are required to create car' })
      }
      const carDoc = {
        brand: String(brand).trim(),
        model: String(model).trim(),
        year: toNumber(year),
        fuelType: fuelType || undefined,
        transmission: transmission || undefined,
        mileage: toNumber(mileage),
        features: Array.isArray(features) ? features : undefined,
        description: `${brand} ${model}${year ? ' ' + year : ''} • ${fuelType || ''} • ${transmission || ''}`.replace(/\s+•\s+$/, '')
      }
      if (Array.isArray(images) && images.length) {
        carDoc.images = images
      } else {
        const url = resolveModelImage(brand, model)
        carDoc.images = url ? [url] : []
      }
      car = await Car.create(carDoc)
    }

    const adTitle = title || `${car.brand} ${car.model} ${car.year || ''}`.trim()
    const ad = await Ad.create({
      title: adTitle,
      car: car._id,
      seller: req.user?.name || req.user?.email || 'User',
      price: toNumber(price) ?? 0,
      status: 'active'
    })

    res.status(StatusCodes.CREATED).json({ ad, car })
  } catch (err) { next(err) }
}

export async function listAds (req, res, next) {
  try {
    const pageNum  = Math.max(1, parseInt(req.query.page || '1', 10))
    const limitNum = Math.max(1, Math.min(50, parseInt(req.query.limit || '12', 10)))
    const sortStr  = buildStableSort(req.query.sort)
    const filter = {}
    if (req.query.status) filter.status = req.query.status

    const total = await Ad.countDocuments(filter)
    const items = await Ad.find(filter)
      .populate('car')
      .populate('rentedBy', 'name email role')
      .sort(sortStr)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean()

    for (const ad of items) {
      if (ad?.car && (!ad.car.images || !ad.car.images.length)) {
        const url = resolveModelImage(ad.car.brand, ad.car.model)
        if (url) ad.car.images = [url]
      }
    }

    res.json({
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      items
    })
  } catch (err) { next(err) }
}

export async function getAd (req, res, next) {
  try {
    const ad = await Ad.findById(req.params.id).populate('car').lean()
    if (!ad) return res.status(StatusCodes.NOT_FOUND).json({ error: 'Ad not found' })
    if (ad?.car && (!ad.car.images || !ad.car.images.length)) {
      const url = resolveModelImage(ad.car.brand, ad.car.model)
      if (url) ad.car.images = [url]
    }
    res.json(ad)
  } catch (err) { next(err) }
}

export async function deleteAd (req, res, next) {
  try {
    const id = req.params.id
    const ad = await Ad.findById(id).lean()
    if (!ad) return res.status(StatusCodes.NOT_FOUND).json({ error: 'Ad not found' })

    await Ad.deleteOne({ _id: id })

    const cascade =
      req.method === 'POST'
        ? Boolean(req.body?.cascade)
        : (req.query?.cascade === '1' || req.query?.cascade === 'true')

    let deletedCarId = null
    if (cascade && ad.car) {
      const other = await Ad.countDocuments({ car: ad.car })
      if (other === 0) {
        const deletedCar = await Car.findByIdAndDelete(ad.car)
        if (deletedCar) deletedCarId = String(deletedCar._id)
      }
    }

    res.json({ ok: true, deletedId: id, deletedCarId })
  } catch (err) { next(err) }
}

export async function rentAd (req, res, next) {
  try {
    const ad = await Ad.findById(req.params.id)
    if (!ad) return res.status(StatusCodes.NOT_FOUND).json({ error: 'Ad not found' })
    if (ad.status !== 'active') {
      return res.status(StatusCodes.CONFLICT).json({ error: 'Ad is not available' })
    }
    ad.status = 'reserved'
    ad.rentedBy = req.user.id
    ad.rentedAt = new Date()
    await ad.save()
    res.json({ ok: true, adId: ad._id })
  } catch (err) { next(err) }
}

export async function unreserveAd (req, res, next) {
  try {
    const ad = await Ad.findById(req.params.id)
    if (!ad) return res.status(StatusCodes.NOT_FOUND).json({ error: 'Ad not found' })
    if (ad.status !== 'reserved') {
      return res.status(StatusCodes.CONFLICT).json({ error: 'Ad is not reserved' })
    }
    ad.status = 'active'
    ad.rentedBy = null
    ad.rentedAt = null
    await ad.save()
    res.json({ ok: true, adId: ad._id })
  } catch (err) { next(err) }
}
