// src/controllers/car.controller.js
import Car from '../models/Car.js'
import Ad from '../models/Ad.js'
import { resolveModelImage } from '../utils/images.js'
import { StatusCodes } from 'http-status-codes'

function toNumber (v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

// Stabilan sort: dodaj sekundarni po _id
function buildStableSort (sort) {
  let s = typeof sort === 'string' && sort.trim() ? sort.trim() : '-createdAt'
  s = s.split(',').join(' ')

  const hasId = /\b_id\b/.test(s)
  const hasCreated = /\bcreatedAt\b/.test(s)
  if (!hasId) {
    if (/\-createdAt\b/.test(s)) s += ' -_id'
    else if (hasCreated) s += ' _id'
    else s += ' -_id' // default stabilno opadajuće
  }
  return s
}

export async function listCars (req, res, next) {
  try {
    const pageNum  = Math.max(1, parseInt(req.query.page || '1', 10))
    const limitNum = Math.max(1, Math.min(24, parseInt(req.query.limit || '6', 10)))
    const sortStr  = buildStableSort(req.query.sort)

    const filter = {}
    const total = await Car.countDocuments(filter)

    const items = await Car.find(filter)
      .sort(sortStr)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean()

    // ako nema slika – probaj da dodeliš lokalnu na osnovu modela
    for (const c of items) {
      if (!c.images || !c.images.length) {
        const url = resolveModelImage(c.brand, c.model)
        if (url) c.images = [url]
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

export async function getCar (req, res, next) {
  try {
    const car = await Car.findById(req.params.id).lean()
    if (!car) return res.status(StatusCodes.NOT_FOUND).json({ error: 'Car not found' })
    if (!car.images || !car.images.length) {
      const url = resolveModelImage(car.brand, car.model)
      if (url) car.images = [url]
    }
    res.json(car)
  } catch (err) { next(err) }
}

export async function createCar (req, res, next) {
  try {
    const {
      brand, model,
      year, fuelType, transmission,
      mileage, features,
      price,          // required po tvojoj šemi
      title,          // opcioni naslov oglasa
      images,         // opcionalno: niz URL-ova/slika
      createAd        // bool, ako želiš da odmah napraviš oglas
    } = req.body || {}

    if (!brand || !model) {
      return res.status(StatusCodes.BAD_REQUEST).json({ error: 'brand and model are required' })
    }

    const priceNum = toNumber(price)
    if (priceNum === undefined) {
      return res.status(StatusCodes.BAD_REQUEST).json({ error: 'price is required' })
    }

    const carDoc = {
      brand: String(brand).trim(),
      model: String(model).trim(),
      year: toNumber(year),
      fuelType: fuelType || undefined,
      transmission: transmission || undefined,
      mileage: toNumber(mileage),
      features: Array.isArray(features) ? features : undefined,
      description: `${brand} ${model}${year ? ' ' + year : ''} • ${fuelType || ''} • ${transmission || ''}`.replace(/\s+•\s+$/, ''),
      price: priceNum
    }

    if (Array.isArray(images) && images.length) {
      carDoc.images = images
    } else {
      const url = resolveModelImage(brand, model)
      carDoc.images = url ? [url] : []
    }

    const car = await Car.create(carDoc)

    let ad = null
    if (createAd) {
      const adTitle = title || `${car.brand} ${car.model} ${car.year || ''}`.trim()
      ad = await Ad.create({
        title: adTitle,
        car: car._id,
        seller: req.user?.name || req.user?.email || 'User',
        price: priceNum,
        status: 'active'
      })
    }

    return res.status(StatusCodes.CREATED).json({ car, adId: ad?._id || null })
  } catch (err) { next(err) }
}
