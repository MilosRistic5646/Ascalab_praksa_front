// scripts/seed-more-vehicles.js
import dotenv from 'dotenv'
dotenv.config() // ⬅️ učitaj .env odmah, pre svega

// ⬇️ Dinamički import-i (garantuje redosled: prvo .env, pa ostalo)
const { default: mongoose } = await import('mongoose')
const { default: connectDB } = await import('../src/utils/connectDB.js')
const { default: Car } = await import('../src/models/Car.js')
const { default: Ad } = await import('../src/models/Ad.js')
const { resolveModelImage } = await import('../src/utils/images.js')

// ────────────────────────────────────────────────────────────────────────────────

const moreCars = [
  ['Renault','Kadjar', 2019,13500,'diesel','manual',   78000,['LED','Parking senzori','Navi','Tempomat']],
  ['Renault','Koleos', 2021,23500,'petrol','automatic',41000,['Kožna sedišta','Camera','LED','Keyless']],
  ['Renault','Talisman',2019,15500,'diesel','automatic',98000,['LED','Navi','Adaptivni tempomat']],
  ['Renault','Scenic', 2017, 8500,'diesel','manual',  120000,['7 sedišta','Park Assist','Bluetooth']],
  ['Renault','Arkana', 2023,27900,'hybrid','automatic',15000,['Android Auto','CarPlay','LED','Lane Assist']],
  ['Renault','Austral',2023,32900,'hybrid','automatic',12000,['HUD','Matrix LED','360 kamera']],
  ['Renault','Zoe',    2021,17500,'electric','automatic',22000,['Brzo punjenje','CarPlay','Grejanje sedišta']],
  ['Renault','Laguna', 2010, 3500,'diesel','manual',  180000,['Klima','Tempomat','ESP']],
  ['Renault','Espace', 2018,16500,'diesel','automatic',90000,['7 sedišta','Panorama','Navi']],
  ['Renault','Fluence',2014, 5200,'petrol','manual',  130000,['AC','Bluetooth','Tempomat']]
]

function carDoc([brand, model, year, price, fuelType, transmission, mileage, features]) {
  const img = resolveModelImage(brand, model)
  return {
    brand, model, year, price,
    fuelType, transmission, mileage,
    features,
    description: `${brand} ${model} ${year} • ${fuelType} • ${transmission}`,
    images: img ? [img] : []
  }
}

async function upsertCarAndAd(c) {
  // Car: upsert po (brand, model, year)
  const car = await Car.findOneAndUpdate(
    { brand: c.brand, model: c.model, year: c.year },
    { $set: c },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  )

  // Ad: upsert po (car, title)
  const title = `${c.brand} ${c.model} ${c.year}`
  await Ad.updateOne(
    { car: car._id, title },
    { $set: { car: car._id, title, price: c.price, seller: 'Admin', status: 'active' } },
    { upsert: true }
  )
}

async function seedMore() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is not set')
  }
  await connectDB(uri)

  console.log('➕ Dodajem više vozila (bez brisanja postojećih)...')
  for (const row of moreCars) {
    const c = carDoc(row)
    await upsertCarAndAd(c)
    console.log(`  ✓ ${c.brand} ${c.model} ${c.year}`)
  }

  console.log('✅ Gotovo. Oglasi kreirani/aktualizovani.')
  await mongoose.connection.close()
}

seedMore().catch(err => {
  console.error('❌ Greška:', err)
  process.exit(1)
})
