import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)
const repoRoot = path.resolve(__dirname, '..', '..')

const candidate1 = path.join(repoRoot, 'slike')
const candidate2 = path.join(process.cwd(), 'slike')

let SLIKE_DIR = fs.existsSync(candidate1) ? candidate1
              : fs.existsSync(candidate2) ? candidate2
              : candidate1

if (!fs.existsSync(SLIKE_DIR)) fs.mkdirSync(SLIKE_DIR, { recursive: true })

const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.avif']

export function getSlikeDir () {
  return SLIKE_DIR
}

export function toSlikeUrl (absPath) {
  return '/slike/' + path.relative(SLIKE_DIR, absPath).replace(/\\/g, '/')
}

function findByBasename (basenames, folders) {
  for (const folder of folders) {
    for (const base of basenames) {
      for (const ext of ALLOWED_EXTS) {
        const p = path.join(folder, base + ext)
        try { if (fs.existsSync(p)) return toSlikeUrl(p) } catch {}
      }
    }
  }
  return null
}

function variantsFor (brand = '', model = '') {
  const b = String(brand || '').trim()
  const m = String(model || '').trim()
  const out = new Set()
  const pushAll = (s) => {
    if (!s) return
    out.add(s)
    out.add(s.toLowerCase())
    out.add(s.toUpperCase())
    out.add(s.replace(/\s+/g, '-'))
    out.add(s.replace(/\s+/g, '_'))
    out.add(s.replace(/\s+/g, ''))
  }
  pushAll(m)
  if (b && m) pushAll(`${b} ${m}`)
  return Array.from(out)
}

export function resolveHeroImages () {
  const names = ['hero-image1', 'hero-image2', 'hero-image3', 'hero-image4']
  const folders = [path.join(SLIKE_DIR, 'carousel'), SLIKE_DIR]
  const urls = []
  for (const n of names) {
    const url = findByBasename([n], folders)
    if (url) urls.push(url)
  }
  return urls
}

export function resolveModelImage (brand = '', model = '') {
  const folders = [path.join(SLIKE_DIR, 'cars'), SLIKE_DIR]
  const bases = variantsFor(brand, model)
  return findByBasename(bases, folders)
}
