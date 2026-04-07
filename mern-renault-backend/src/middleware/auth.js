import jwt from 'jsonwebtoken'

function extractToken(req) {
  const cookieTok = req.cookies?.token
  if (cookieTok) return cookieTok
  const h = req.headers?.authorization || req.headers?.Authorization
  if (h && typeof h === 'string' && h.toLowerCase().startsWith('bearer ')) {
    return h.slice(7).trim()
  }
  return null
}

export function authRequired(req, res, next) {
  try {
    const token = extractToken(req)
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: payload.id, role: payload.role, email: payload.email, name: payload.name }
    next()
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
}

export function adminOnly(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' })
  next()
}

export function userOnly(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.user.role !== 'user') return res.status(403).json({ error: 'Forbidden' })
  next()
}
