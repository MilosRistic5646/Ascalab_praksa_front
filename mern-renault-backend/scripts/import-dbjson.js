// scripts/import-dbjson.js
import dotenv from 'dotenv'
dotenv.config()

import fs from 'fs/promises'
import path from 'path'
import bcrypt from 'bcryptjs'

import connectDB from '../src/utils/connectDB.js'
import User from '../src/models/User.js'
import Car from '../src/models/Car.js'
import Ad from '../src/models/Ad.js'

async function main () {
  const file = process.env.DBJSON_PATH || path.resolve(process.cwd(), 'db.json')
  const raw = await fs.readFile(file, 'utf-8')
  const db = JSON.parse(raw)

  await connectDB(process.env.MONGODB_URI)

  console.log('→ Import users...')
  let uCount = 0
  for (const u of db.users || []) {
    const email = (u.email || '').trim().toLowerCase()
    const username = (u.username || '').trim()
    const name = (u.name || username || email || 'User').trim()
    const srcPass = String(u.password || u.passwordHash || 'password123')
    const passHash = srcPass.startsWith('$2')
      ? srcPass
      : await bcrypt.hash(srcPass, 10)
    const role = u.role === 'admin' ? 'admin' : 'user'

    // upsert preko email-a ako postoji; inače po username-u
    const query = email ? { email } : { username }
    const update = {
      $set: { name, email: email || undefined, username: username || undefined, password: passHash, role }
    }
    const opts = { upsert: true }
    await User.updateOne(query, update, opts)
    uCount++
  }
  console.log(`✔ Users imported: ${uCount}`)

  console.log('→ Import cars...')
  // mapa legacyId → Car._id
  const carIdMap = new Map()
  let cCount = 0
  for (const c of db.cars || []) {
    const brand = (c.brand || '').trim()
    const model = (c.model || '').trim()
    const year = Number(c.year || 0)
    const price = Number(c.price || 0)
    const description = c.description || ''
    const features = Array.isArray(c.features) ? c.features : []
    const images = Array.isArray(c.images) ? c.images : []

    const query = { brand, model, year }
    const update = {
      $set: { brand, model, year, price, description, features, images }
    }
    const opts = { upsert: true, returnDocument: 'after' }
    const res = await Car.findOneAndUpdate(query, update, opts)
    const doc = res?._id ? res : await Car.findOne(query)
    const id = doc._id
    if (c.legacyId != null) carIdMap.set(String(c.legacyId), String(id))
    cCount++
  }
  console.log(`✔ Cars imported: ${cCount}`)

  console.log('→ Import ads...')
  let aCount = 0
  for (const a of db.ads || []) {
    // db.json koristi carLegacyId
    const legacy = String(a.carLegacyId || a.carId || '')
    const carId = carIdMap.get(legacy)
    if (!carId) {
      console.warn('  ! Skip ad (no car match) for legacy:', legacy)
      continue
    }
    const title = (a.title || '').trim()
    const price = Number(a.price || 0)
    // Pokušaj da nađeš prodavca po imenu ili email-u, ili koristi “Admin”
    let seller = 'Admin'
    if (a.sellerEmail) seller = a.sellerEmail
    else if (a.sellerName) seller = a.sellerName

    // upsert po (carId, title)
    const query = { car: carId, title }
    const update = { $set: { car: carId, title, price, seller, status: 'active' } }
    const opts = { upsert: true }
    await Ad.updateOne(query, update, opts)
    aCount++
  }
  console.log(`✔ Ads imported: ${aCount}`)

  console.log('✅ Import finished.')
  process.exit(0)
}

main().catch(err => {
  console.error('Import failed:', err)
  process.exit(1)
})
