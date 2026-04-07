// src/controllers/auth.controller.js
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const COOKIE_NAME = 'token'

function signToken(user) {
  const payload = { id: user._id, role: user.role, name: user.name, email: user.email }
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d'
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn })
}

function setAuthCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production'
  const maxAgeMs = 7 * 24 * 60 * 60 * 1000
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: maxAgeMs,
    path: '/'
  })
}

function sanitize(user) {
  const { _id, name, email, role, createdAt, updatedAt } = user
  return { _id, name, email, role, createdAt, updatedAt }
}

function esc(s=''){ return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&') }

/** REGISTER */
export async function register(req, res) {
  const rawName = String(req.body?.name || '').trim()
  const rawEmail = String(req.body?.email || '').trim().toLowerCase()
  const rawPass = String(req.body?.password || '')

  if (!rawName || !rawEmail || !rawPass) {
    return res.status(400).json({ error: 'Missing fields' })
  }

  // case-insensitive provera zauzetosti
  const rx = new RegExp(`^${esc(rawEmail)}$`, 'i')
  const exists = await User.findOne({ email: rx })
  if (exists) return res.status(409).json({ error: 'Email already in use' })

  const hash = await bcrypt.hash(rawPass, 10)
  const user = await User.create({
    name: rawName,
    email: rawEmail,
    password: hash,
    role: 'user'
  })

  const token = signToken(user)
  setAuthCookie(res, token)
  return res.status(201).json({ token, user: sanitize(user) })
}

/** LOGIN (podržava legacy password/passwordHash + self-heal) */
export async function login(req, res) {
  const needle = String(req.body?.email || '').trim()
  const rawPass = String(req.body?.password || '')
  if (!needle || !rawPass) return res.status(400).json({ error: 'Missing email/password' })

  const rx = new RegExp(`^${esc(needle)}$`, 'i')
  const user = await User.findOne({ $or: [{ email: rx }, { username: rx }] })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })

  const stored = String(user.password || user.passwordHash || '')
  const isHash = stored.startsWith('$2')
  const ok = isHash ? await bcrypt.compare(rawPass, stored) : (rawPass === stored)
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' })

  // self-heal u kanonski oblik
  const next = {}
  if (user.email) next.email = String(user.email).toLowerCase()
  next.password = isHash ? stored : await bcrypt.hash(rawPass, 10)
  await User.updateOne({ _id: user._id }, { $set: next, $unset: { passwordHash: '' } })

  const token = signToken({ ...user.toObject(), email: next.email || user.email })
  setAuthCookie(res, token)
  return res.json({ token, user: sanitize({ ...user.toObject(), email: next.email || user.email }) })
}

/** ME */
export async function me(req, res) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' })
  const user = await User.findById(req.user.id)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  return res.json({ user: sanitize(user) })
}

/** LOGOUT */
export async function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, { path: '/' })
  return res.json({ ok: true })
}
