// scripts/seed.js
import dotenv from 'dotenv'
dotenv.config() // učitaj .env odmah

// Dinamički importi da .env bude spreman pre svega
const { default: mongoose } = await import('mongoose')
const { default: bcrypt } = await import('bcryptjs')
const { default: connectDB } = await import('../src/utils/connectDB.js')

const { default: User } = await import('../src/models/User.js')
const { default: Car } = await import('../src/models/Car.js')
const { default: Ad } = await import('../src/models/Ad.js')
const { resolveModelImage } = await import('../src/utils/images.js')

// ────────────────────────────────────────────────────────────────────────────────
// Osnovna 3 vozila
const baseCars = [
  { brand: 'Renault', model: 'Clio',   year: 2018, price:  65, fuelType: 'petrol',  transmission: 'manual',    mileage:  85000, features: ['AC','ABS'] },
  { brand: 'Renault', model: 'Megane', year: 2020, price: 115, fuelType: 'diesel',  transmission: 'manual',    mileage:  60000, features: ['Cruise','LED'] },
  { brand: 'Renault', model: 'Captur', year: 2022, price: 79, fuelType: 'hybrid',  transmission: 'automatic', mileage:  22000, features: ['Android Auto','CarPlay'] }
]

// Dodatna vozila (iz prethodne skripte)
const moreCars = [
  //  brand,   model,     year,  price,  fuel,      transm,      km,     features
  ['Renault', 'Kadjar',   2019, 50,  'diesel',  'manual',    78000,  ['LED', 'Parking senzori', 'Navi', 'Tempomat']],
  ['Renault', 'Koleos',   2021, 60,  'petrol',  'automatic', 41000,  ['Kožna sedišta', 'Camera', 'LED', 'Keyless']],
  ['Renault', 'Talisman', 2019, 55,  'diesel',  'automatic', 98000,  ['LED', 'Navi', 'Adaptivni tempomat']],
  ['Renault', 'Scenic',   2017,  85,  'diesel',  'manual',   120000,  ['7 sedišta', 'Park Assist', 'Bluetooth']],
  ['Renault', 'Arkana',   2023, 79,  'hybrid',  'automatic', 15000,  ['Android Auto', 'CarPlay', 'LED', 'Lane Assist']],
  ['Renault', 'Austral',  2023, 89,  'hybrid',  'automatic', 12000,  ['HUD', 'Matrix LED', '360 kamera']],
  ['Renault', 'Zoe',      2021, 75,  'electric','automatic', 22000,  ['Brzo punjenje', 'CarPlay', 'Grejanje sedišta']],
  ['Renault', 'Laguna',   2010,  60,  'diesel',  'manual',   180000,  ['Klima', 'Tempomat', 'ESP']],
  ['Renault', 'Espace',   2018, 65,  'diesel',  'automatic', 90000,  ['7 sedišta', 'Panorama', 'Navi']],
  ['Renault', 'Fluence',  2014,  52,  'petrol',  'manual',   130000,  ['AC', 'Bluetooth', 'Tempomat']]
]

function fromTuple([brand, model, year, price, fuelType, transmission, mileage, features]) {
  const img = resolveModelImage(brand, model)
  return {
    brand, model, year, price,
    fuelType, transmission, mileage,
    features,
    description: `${brand} ${model} ${year} • ${fuelType} • ${transmission}`,
    images: img ? [img] : []
  }
}

function withImage(car) {
  const img = resolveModelImage(car.brand, car.model)
  return {
    ...car,
    description: car.description || `${car.brand} ${car.model} ${car.year} • ${car.fuelType} • ${car.transmission}`,
    images: img ? [img] : (Array.isArray(car.images) ? car.images : [])
  }
}

async function seed() {
  try {
    const uri = process.env.MONGODB_URI
    if (!uri) throw new Error('MONGODB_URI is not set')
    await connectDB(uri)

    console.log('🧹 Clearing collections...')
    await Promise.all([
      User.deleteMany({}),
      Car.deleteMany({}),
      Ad.deleteMany({})
    ])

    console.log('👤 Creating users...')
    const hashAdmin = await bcrypt.hash('test1234', 10)
    const hashUser  = await bcrypt.hash('password123', 10)

    const [admin, user] = await User.create([
      { name: 'Admin', email: 'admin@local.test', password: hashAdmin, role: 'admin' },
      { name: 'User',  email: 'user@example.com', password: hashUser,  role: 'user'  }
    ])

    console.log('🚗 Creating cars (osnovna + dodatna)...')
    const extraCarsDocs = moreCars.map(fromTuple)
    const allCarsDocs = [
      ...baseCars.map(withImage),
      ...extraCarsDocs
    ]

    const createdCars = await Car.create(allCarsDocs)

    console.log('📣 Creating ads (po jedan za svako vozilo)...')
    const ads = createdCars.map(c => ({
      title: `${c.brand} ${c.model} ${c.year}`,
      car: c._id,
      seller: admin.name,       // ili admin.email, po želji
      price: c.price,
      status: 'active'
    }))
    await Ad.create(ads)

    console.log(`✅ Seed complete. Kreirano korisnika: 2, vozila: ${createdCars.length}, oglasa: ${ads.length}`)
  } catch (err) {
    console.error('Seed failed:', err)
    process.exitCode = 1
  } finally {
    await mongoose.connection.close()
  }
}

seed()
