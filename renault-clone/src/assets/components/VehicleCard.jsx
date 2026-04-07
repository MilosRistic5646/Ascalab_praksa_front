import React, { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@/lib/api'
import { useUser } from '@/assets/context/UserContext'

export default function VehicleCard({
  id,
  adId,
  name,
  description,
  price,
  image,
  onRemoved,
  onRented
}) {
  const navigate = useNavigate()
  const { user } = useUser()
  const isAdmin = user?.role === 'admin'
  const isUser  = user?.role === 'user'
  const [working, setWorking] = useState(false)

  const arming = useRef(false)
  const armTimer = useRef(null)

  const armDelete = () => {
    arming.current = true
    clearTimeout(armTimer.current)
    armTimer.current = setTimeout(() => { arming.current = false }, 5000)
  }

  const handleDelete = async (e) => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    console.log('[UI] Delete click. isAdmin=', isAdmin, 'adId=', adId)

    if (!isAdmin) { alert('Samo admin može da briše oglase.'); return }
    if (!adId)   { alert('Nije pronađen ID oglasa.'); return }

    let proceed = false
    try {
      proceed = typeof window !== 'undefined' && typeof window.confirm === 'function'
        ? window.confirm('Da li sigurno želiš da obrišeš oglas i eventualno vozilo?')
        : false
    } catch { proceed = false }

    if (!proceed) {
      if (!arming.current) {
        armDelete()
        alert('Klikni ponovo u roku od 5 sekundi da potvrdiš brisanje.')
        return
      }
      proceed = true
      arming.current = false
    }

    try {
      setWorking(true)
      console.log('[API] deleting ad via POST /delete …', adId)

      let res
      try {
        res = await api.post(`/ads/${adId}/delete`, { cascade: true })
      } catch (e1) {
        const s = e1?.response?.status
        console.warn('[API] POST /delete failed (status=', s, '). Fallback to DELETE …')
        res = await api.delete(`/ads/${adId}`, { params: { cascade: 1 } })
      }

      const status = res?.status
      const data = res?.data
      console.log('[API] delete result:', status, data)

      const deletedCarId = data?.deletedCarId || null
      const removeCar = Boolean(deletedCarId)
      onRemoved?.(adId, { removeCar, carId: id })

      alert(removeCar ? 'Oglas i povezano vozilo su obrisani.' : 'Oglas je obrisan.')
    } catch (err) {
      console.error('[API] delete error:', err)
      const msg = err?.response?.data?.error || err?.message || 'Greška pri brisanju oglasa'
      alert(msg)
    } finally {
      setWorking(false)
    }
  }

  const handleEdit = (e) => {
    e?.preventDefault?.(); e?.stopPropagation?.()
    if (!isAdmin || !adId) return
    navigate(`/addad?edit=${adId}`)
  }

  const handleRent = async (e) => {
    e?.preventDefault?.(); e?.stopPropagation?.()
    if (!isUser || !adId) return
    try {
      setWorking(true)
      await api.post(`/ads/${adId}/rent`)
      onRented?.(adId)
      alert('Uspešno ste rezervisali vozilo.')
    } catch (err) {
      console.error('[API] rent error:', err)
      const msg = err?.response?.data?.error || err.message || 'Greška pri rezervaciji'
      alert(msg)
    } finally {
      setWorking(false)
    }
  }

  const handleSeeMore = (e) => { e?.preventDefault?.(); e?.stopPropagation?.(); navigate(`/vehicles/${id}`) }

  const btnCls = (base) => `${base} relative z-10 pointer-events-auto`

  return (
    <div className="relative border rounded-lg overflow-hidden shadow-sm bg-white dark:bg-gray-800">
      <div className="h-40 bg-gray-100 dark:bg-gray-700 overflow-hidden">
        <img
          src={image || '/slike/hero-image1.jpg'}
          alt=""
          className="w-full h-full object-cover"
          onError={(e)=>{ e.currentTarget.src='/slike/hero-image1.jpg' }}
        />
      </div>

      <div className="p-4">
        <div className="font-semibold">{name}</div>
        <div className="text-sm opacity-80">{description}</div>
        <div className="mt-2 font-bold">{price} €/dan</div>

        {/* Debug info – otkomentariši po potrebi */}
        {/* <div className="text-xs mt-1 opacity-60">carId={id} adId={adId}</div> */}

        <div className="mt-3 flex flex-wrap gap-2">
          {/* USER */}
          {isUser && adId && (
            <button
              type="button"
              onClick={handleRent}
              disabled={working}
              className={btnCls(`px-3 py-1 rounded text-white ${working ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`)}
            >
              {working ? 'Radim…' : 'Rezerviši'}
            </button>
          )}
          {isUser && (
            <button
              type="button"
              onClick={handleSeeMore}
              className={btnCls('px-3 py-1 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700')}
            >
              Prikaži više
            </button>
          )}

          {/* ADMIN */}
          {isAdmin && adId && (
            <>
              <button
                type="button"
                onClick={handleDelete}
                disabled={working}
                className={btnCls(`px-3 py-1 rounded text-white ${working ? 'bg-gray-400' : 'bg-red-600 hover:bg-red-700'}`)}
                title="Obriši oglas (klikni još jednom za potvrdu ako modal ne izađe)"
              >
                {working ? 'Radim…' : (arming.current ? 'Klikni ponovo za potvrdu' : 'Obriši')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
