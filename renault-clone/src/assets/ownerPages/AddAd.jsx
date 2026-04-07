import React, { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { UserContext } from '@/assets/context/UserContext'
import { api } from '@/lib/api'

const FUEL_TYPES = ['petrol', 'diesel', 'hybrid', 'electric']
const TRANSMISSIONS = ['manual', 'automatic']

const AddAd = () => {
  const { user } = useContext(UserContext)
  const navigate = useNavigate()

  // Car polja
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState('')
  const [fuelType, setFuelType] = useState('')
  const [transmission, setTransmission] = useState('')
  const [mileage, setMileage] = useState('')
  const [featuresInput, setFeaturesInput] = useState('')
  const [imagesInput, setImagesInput] = useState('') 
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')

  // Ad polja (opciono)
  const [createAd, setCreateAd] = useState(true)
  const [title, setTitle] = useState('')

  const [loading, setLoading] = useState(false)

  if (!user) {
    return (
      <div className="text-center text-red-500 mt-10">
        Morate biti prijavljeni da biste dodali vozilo / oglas.
      </div>
    )
  }

  const parseImages = (raw) => {
    if (!raw) return []
    return raw
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map(s => {
        if (/^https?:\/\//i.test(s)) return s
        if (s.startsWith('/')) return s
        return `/slike/${s}`
      })
  }

  const parseFeatures = (raw) => {
    if (!raw) return undefined
    const arr = raw.split(',').map(s => s.trim()).filter(Boolean)
    return arr.length ? arr : undefined
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!brand || !model) {
      toast.warn('Unesite marku (brand) i model.')
      return
    }

    const yearNum = year ? parseInt(year, 10) : undefined
    const mileageNum = mileage ? parseInt(mileage, 10) : undefined
    const priceNum = price ? parseInt(price, 10) : NaN
    if (!Number.isFinite(priceNum)) {
      toast.warn('Unesite ispravnu cenu (price).')
      return
    }

    const images = parseImages(imagesInput)
    const features = parseFeatures(featuresInput)

    const payload = {
      brand: brand.trim(),
      model: model.trim(),
      year: Number.isFinite(yearNum) ? yearNum : undefined,
      fuelType: fuelType || undefined,
      transmission: transmission || undefined,
      mileage: Number.isFinite(mileageNum) ? mileageNum : undefined,
      features,
      images: images.length ? images : undefined,
      description: description?.trim() || undefined,
      price: priceNum,               // ⬅ upisuje se u Car (obavezno)
      // Ad opcije:
      createAd: Boolean(createAd),   // ako je true, odmah kreira i oglas
      title: title?.trim() || undefined
    }

    setLoading(true)
    try {
      const { data, status } = await api.post('/cars', payload)
      if (!(status >= 200 && status < 300)) throw new Error('Neuspešan odgovor servera.')
      toast.success(createAd ? 'Vozilo i oglas su kreirani.' : 'Vozilo je kreirano.')
      navigate('/vehicles')
    } catch (err) {
      console.error('Create car/ad error:', err)
      const msg = err?.response?.data?.error || err?.message || 'Došlo je do greške. Pokušajte kasnije.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 bg-white dark:bg-gray-800 shadow-md rounded-lg">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-6">
        Dodaj novo vozilo {createAd ? 'i oglas' : ''}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* GRID: Osnovni podaci */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Marka (brand)</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
              placeholder="Renault"
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Model</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
              placeholder="Clio / Megane / Kadjar..."
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Godište (year)</label>
            <input
              type="number"
              min="1900"
              max="2100"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
              placeholder="2021"
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Kilometraža (km)</label>
            <input
              type="number"
              min="0"
              step="1"
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
              placeholder="60000"
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Gorivo (fuelType)</label>
            <select
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
            >
              <option value="">— izaberi —</option>
              {FUEL_TYPES.map(ft => <option key={ft} value={ft}>{ft}</option>)}
            </select>
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Menjač (transmission)</label>
            <select
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
            >
              <option value="">— izaberi —</option>
              {TRANSMISSIONS.map(tr => <option key={tr} value={tr}>{tr}</option>)}
            </select>
          </div>
        </div>

        {/* Opis */}
        <div>
          <label className="block mb-1 text-gray-700 dark:text-gray-300">Opis</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
            placeholder="Kratak opis vozila..."
          />
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Ako ostaviš prazno, server će generisati podrazumevani opis.
          </p>
        </div>

        {/* Features */}
        <div>
          <label className="block mb-1 text-gray-700 dark:text-gray-300">Oprema (features)</label>
          <input
            type="text"
            value={featuresInput}
            onChange={(e) => setFeaturesInput(e.target.value)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
            placeholder="AC, ABS, LED, Navi, CarPlay..."
          />
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Unesi zarezom odvojene stavke (npr. <i>AC, ABS, Navi</i>).
          </p>
        </div>

        {/* Images */}
        <div>
          <label className="block mb-1 text-gray-700 dark:text-gray-300">Slike (images)</label>
          <input
            type="text"
            value={imagesInput}
            onChange={(e) => setImagesInput(e.target.value)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
            placeholder="Kadjar.jpg, /slike/cars/Zoe.webp, https://.../img.png"
          />
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Unesi zarezom odvojene putanje ili nazive fajlova. Ako uneseš samo naziv (npr. <i>Kadjar.jpg</i>),
            koristiće se <code>/slike/cars/&lt;naziv&gt;</code>. Ako ostaviš prazno, server će pokušati da pronađe lokalnu sliku po modelu.
          </p>
        </div>

        {/* Cena – obavezna uvek (Car.price je required) */}
        <div>
          <label className="block mb-1 text-gray-700 dark:text-gray-300">Cena (€) – obavezno</label>
          <input
            type="number"
            min="0"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
            placeholder="11500"
            required
          />
        </div>

        {/* Kreiranje oglasa odmah */}
        <div className="flex items-center gap-3">
          <input
            id="createAd"
            type="checkbox"
            checked={createAd}
            onChange={(e) => setCreateAd(e.target.checked)}
            className="h-4 w-4"
          />
          <label htmlFor="createAd" className="text-gray-700 dark:text-gray-300">
            Kreiraj oglas odmah za ovo vozilo
          </label>
        </div>

        {/* Naslov oglasa (opciono) */}
        {createAd && (
          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Naslov oglasa (opciono)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
              placeholder="Renault Kadjar 2019, odličan SUV"
            />
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
          >
            {loading ? 'Dodavanje…' : (createAd ? 'Dodaj vozilo i oglas' : 'Dodaj vozilo')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddAd
