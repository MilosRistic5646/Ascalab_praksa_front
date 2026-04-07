// src/server.js
import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import cookieParser from 'cookie-parser'
import bcrypt from 'bcryptjs'

import connectDB from './utils/connectDB.js'

import User from './models/User.js'
import authRoutes from './routes/auth.routes.js'
import carRoutes from './routes/car.routes.js'
import adRoutes from './routes/ad.routes.js'
import messageRoutes from './routes/message.routes.js' 
import { listAds } from './controllers/ad.controller.js'
import { getSlikeDir, resolveHeroImages } from './utils/images.js'

const app = express()

/* ---------- Security / parsers ---------- */
app.use(helmet())
app.use(express.json({ limit: '5mb' }))
app.use(cookieParser())
app.use(morgan('dev'))

/* ---------- CORS ---------- */
const allowed = ['http://localhost:5173', 'http://127.0.0.1:5173']
app.use(cors({
  origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)),
  credentials: true,
  methods: ['GET','HEAD','PUT','PATCH','POST','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization','X-Requested-With']
}))
app.options('*', cors())

/* ---------- Rate limit ---------- */
app.use(rateLimit({ windowMs: 60 * 1000, limit: 200 }))

/* ---------- Debug logger za DELETE oglase ---------- */
app.use((req, _res, next) => {
  if (req.method === 'DELETE' && req.path.startsWith('/api/ads/')) {
    console.log('→ DELETE', req.path, 'cookie token?', Boolean(req.cookies?.token))
  }
  next()
})

/* ---------- Statika za slike ---------- */
const slikeDir = getSlikeDir()
app.use('/slike', express.static(slikeDir, { maxAge: '30d', etag: true }))

/* ---------- Health ---------- */
app.get('/api/health', (_req, res) => res.json({ ok: true }))

/* ---------- Carousel (vrati { images: [...] }) ---------- */
app.get('/api/carousel', (_req, res) => {
  const images = resolveHeroImages() // npr. ['/slike/hero-image1.jpg', ...]
  res.json({ images })
})

/* ---------- API rute ---------- */
app.use('/api/auth', authRoutes)
app.use('/api/cars', carRoutes)
app.use('/api/ads', adRoutes)
app.use('/api/messages', messageRoutes)  // ⬅️ kontakt poruke

/* Rezervisana vozila (admin strana) */
app.get('/api/reserved-ads', (req, res, next) => {
  req.query.status = 'reserved'
  return listAds(req, res, next)
})

/* ---------- DEV: seed admin ---------- */
app.post('/api/debug/seed-user', async (_req, res) => {
  try {
    const email = 'admin@local.test'
    let u = await User.findOne({ email })
    if (!u) {
      const hash = await bcrypt.hash('test1234', 10)
      u = await User.create({ name: 'Admin', email, password: hash, role: 'admin' })
    }
    res.json({ ok: true, email, password: 'test1234' })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

/* ---------- 404 samo za /api/* ---------- */
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not Found' }))

/* ---------- Global error handler (uvek JSON) ---------- */
app.use((err, _req, res, _next) => {
  console.error('❌', err)
  const status = err.status || err.statusCode || 500
  res.status(status).json({ error: err.message || 'Internal Server Error' })
})

/* ---------- Start ---------- */
const PORT = process.env.PORT || 4000
const HOST = '127.0.0.1'

const start = async () => {
  await connectDB(process.env.MONGODB_URI)
  console.log('🖼  Serving images from:', slikeDir)
  app.listen(PORT, HOST, () => console.log(`✅ http://${HOST}:${PORT}`))
}
start().catch((err) => {
  console.error('Failed to start:', err)
  process.exit(1)
})

export default app
