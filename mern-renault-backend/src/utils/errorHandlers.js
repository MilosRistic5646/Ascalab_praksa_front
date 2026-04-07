import { StatusCodes, getReasonPhrase } from 'http-status-codes'

export function notFound (_req, res, _next) {
  res.status(StatusCodes.NOT_FOUND).json({ error: 'Not Found' })
}

export function errorHandler (err, _req, res, _next) {
  const status = err.status || StatusCodes.INTERNAL_SERVER_ERROR
  const message = err.message || getReasonPhrase(status)
  const details = err.details || undefined
  if (process.env.NODE_ENV !== 'production') {
    console.error('❌ Error:', err)
  }
  res.status(status).json({ error: message, details })
}
