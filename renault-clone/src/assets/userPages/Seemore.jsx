// src/assets/userPages/Seemore.jsx
import React, { useEffect, useState, useContext } from 'react'
import { useParams } from 'react-router-dom'
import Footer from '@/assets/components/Footer'
import { UserContext } from '@/assets/context/UserContext'
import { toast } from 'react-toastify'
import { api } from '@/lib/api'

const Seemore = () => {
  const { id } = useParams()             
  const { user } = useContext(UserContext)
  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        setError(null)

        
        const res = await api.get(`/cars/${id}`)
        if (mounted) setVehicle(res.data)
      } catch (err) {
        console.error(err)
        if (mounted) setError('Greška pri učitavanju podataka o vozilu.')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [id])

  const handleReserveClick = async () => {
    if (!user) {
      toast.warn('Morate biti ulogovani da biste rezervisali vozilo.')
      return
    }
    try {
      const when = prompt('Unesite datum i vreme (ISO npr. 2025-09-01T10:00:00Z):')
      if (!when) return
      await api.post('/bookings', {
        carId: vehicle._id,
        scheduledAt: when,
        note: ''
      })
      toast.success('Rezervacija uspešna!')
    } catch (err) {
      console.error(err)
      const msg = err?.response?.data?.error || 'Došlo je do greške. Pokušajte ponovo kasnije.'
      toast.error(msg)
    }
  }

  if (loading) {
    return <div className="flex-grow text-center text-gray-800 dark:text-white">Učitavanje...</div>
  }
  if (error) {
    return <div className="flex-grow text-center text-red-500 dark:text-red-400">Greška: {error}</div>
  }
  if (!vehicle) {
    return <div className="flex-grow text-center text-gray-800 dark:text-white">Vozilo nije pronađeno.</div>
  }

  const img = (Array.isArray(vehicle.images) && vehicle.images[0]) || vehicle.image || '/slike/default.jpg'
  const title = `${vehicle.brand || ''} ${vehicle.model || ''}`.trim() || vehicle.name || 'Vozilo'
  const desc = vehicle.description || ''
  const price = vehicle.price

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900">
      <div className="flex-grow container mx-auto py-12 px-4">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <img
            src={img}
            alt={title}
            className="w-full md:w-1/2 h-auto object-cover rounded-lg shadow-lg"
            onError={(e) => { e.currentTarget.src = '/slike/default.jpg' }}
          />
          <div className="flex flex-col gap-4 md:w-1/2 text-black dark:text-white">
            <h2 className="text-3xl font-bold">{title}</h2>

            <div className="space-y-1 text-gray-700 dark:text-gray-300">
              {vehicle.year && <p><span className="font-semibold">Godina:</span> {vehicle.year}</p>}
              {vehicle.fuelType && <p><span className="font-semibold">Gorivo:</span> {vehicle.fuelType}</p>}
              {vehicle.transmission && <p><span className="font-semibold">Menjač:</span> {vehicle.transmission}</p>}
            </div>

            {desc && <p className="text-lg">{desc}</p>}
            <p className="text-2xl font-bold">
              Cena po danu: {typeof price === 'number' ? `${price} €` : 'N/A'}
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default Seemore
