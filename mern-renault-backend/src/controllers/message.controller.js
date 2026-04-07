import fs from 'fs'
import fsp from 'fs/promises'
import path from 'path'

const DATA_DIR = path.resolve(process.cwd(), 'data')
const FILE_PATH = path.join(DATA_DIR, 'messages.ndjson')

// jednostavna validacija email-a
const emailOk = (e='') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e).trim())

// sanitizacija da ne upišemo kontrolne znakove u fajl
const clean = (s='') => String(s).replace(/[\r\n]+/g, ' ').trim()

export async function createMessage (req, res, next) {
  try {
    const { name, email, message, phone, subject, date } = req.body || {}

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Missing required fields' })
    }
    if (!emailOk(email)) {
      return res.status(400).json({ error: 'Invalid email' })
    }

    const entry = {
      at: new Date().toISOString(),
      date: date || null,
      ip: req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket?.remoteAddress || null,
      ua: req.headers['user-agent'] || null,
      name: clean(name),
      email: String(email).trim().toLowerCase(),
      phone: clean(phone || ''),
      subject: clean(subject || ''),
      message: clean(message)
    }

    await fsp.mkdir(DATA_DIR, { recursive: true })
    await fsp.appendFile(FILE_PATH, JSON.stringify(entry) + '\n', 'utf8')

    return res.json({ ok: true })
  } catch (err) {
    next(err)
  }
}
