import React, { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function ReservedAds() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState(null)
  const [workingId, setWorkingId] = useState(null)

  useEffect(() => {
    let alive = true
    const load = async () => {
      setLoading(true); setErr(null)
      try {
        const { data } = await api.get('/ads', { params: { status: 'reserved', page: 1, limit: 100, sort: '-createdAt' } })
        const ads = Array.isArray(data) ? data : (data?.items || [])
        if (alive) setItems(ads)
      } catch (e) {
        if (alive) setErr(e?.response?.data?.error || e.message)
      } finally {
        if (alive) setLoading(false)
      }
    }
    load()
    return () => { alive = false }
  }, [])

  const unreserve = async (adId) => {
    if (!adId) return
    try {
      setWorkingId(adId)
      await api.post(`/ads/${adId}/unreserve`)
      setItems(prev => prev.filter(x => x._id !== adId))
    } catch (e) {
      alert(e?.response?.data?.error || e.message || 'Greška pri prekidanju rezervacije')
    } finally {
      setWorkingId(null)
    }
  }

  if (loading) return <p>Učitavanje rezervisanih oglasa…</p>
  if (err) return <p className="text-red-600">Greška prilikom učitavanja rezervisanih oglasa: {String(err)}</p>
  if (!items.length) return <p>Nema rezervisanih oglasa.</p>

  return (
    <div className="space-y-3">
      {items.map((ad) => {
        const car = ad.car || {}
        const img = car.images?.[0] || '/slike/hero-image1.jpg'
        return (
          <div key={ad._id} className="border rounded p-3 flex items-center gap-3 bg-white dark:bg-gray-800">
            <img src={img} alt="" className="w-24 h-16 object-cover rounded"
                 onError={(e)=>{e.currentTarget.src='/slike/hero-image1.jpg'}}/>
            <div className="flex-1">
              <div className="font-semibold">{car.brand} {car.model}</div>
              <div className="text-sm opacity-75">{car.year} • {car.fuelType} • {car.transmission}</div>
              <div className="text-sm">Rezervisao: {ad.rentedBy?.name || ad.rentedBy?.email || '—'}</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="font-bold">
                {new Intl.NumberFormat('sr-RS', { style: 'currency', currency: 'EUR' }).format(ad.price)}
              </div>
              <button
                onClick={() => unreserve(ad._id)}
                disabled={workingId === ad._id}
                className={`px-4 py-2 rounded ${workingId === ad._id ? 'bg-gray-400' : 'bg-red-600 hover:bg-red-700'} text-white`}
                title="Vrati oglas u aktivno stanje"
              >
                {workingId === ad._id ? 'Radim…' : 'Prekini rezervaciju'}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
