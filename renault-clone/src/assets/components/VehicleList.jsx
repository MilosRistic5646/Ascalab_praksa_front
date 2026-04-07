// src/assets/components/VehicleList.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '@/lib/api'
import VehicleCard from '@/assets/components/VehicleCard'

const PAGE_SIZE = 6

export default function VehicleList () {
  const [searchParams, setSearchParams] = useSearchParams()
  const currentPage = sanitizePage(searchParams.get('page'))

  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [refetchTick, setRefetchTick] = useState(0)

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const { data: carsData } = await api.get('/cars', {
          params: { page: currentPage, limit: PAGE_SIZE, sort: '-createdAt' }
        })

        const srvPages = Number(carsData?.pages || 1)
        if (srvPages > 0 && currentPage > srvPages) {
          setSearchParams({ page: String(srvPages) }, { replace: true })
          return
        }

        const cars = Array.isArray(carsData?.items) ? carsData.items : []
        const totalCount = Number(carsData?.total || cars.length)
        const pageCount = Number(carsData?.pages || Math.max(1, Math.ceil(totalCount / PAGE_SIZE)))

        const { data: adsData } = await api.get('/ads', { params: { status: 'active', limit: 10000 } })
        const adItems = Array.isArray(adsData?.items) ? adsData.items : []
        const adMap = new Map()
        for (const ad of adItems) {
          const carId = ad?.car?._id || ad?.car
          if (carId && !adMap.has(carId)) adMap.set(carId, ad)
        }

        const list = cars.map((c) => {
          const ad = adMap.get(c._id)
          return {
            id: c._id,
            adId: ad?._id || null,
            name: `${c.brand} ${c.model}${c.year ? ' ' + c.year : ''}`.trim(),
            description: c.description || '',
            price: ad?.price ?? c.price ?? 'Cena nije dostupna',
            image: Array.isArray(c.images) && c.images.length ? c.images[0] : '/slike/hero-image1.jpg'
          }
        })

        if (!alive) return
        setItems(list)
        setTotal(totalCount)
        setPages(pageCount)
      } catch (err) {
        if (!alive) return
        console.error('Greška prilikom učitavanja vozila:', err)
        setError(err?.response?.data?.error || err?.message || 'Greška pri učitavanju.')
        setItems([])
        setTotal(0)
        setPages(1)
      } finally {
        if (alive) setLoading(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    })()
    return () => { alive = false }
  }, [currentPage, refetchTick, setSearchParams])

  const canPrev = currentPage > 1
  const canNext = currentPage < pages

  const pageNumbers = useMemo(() => {
    const maxBtns = 5
    const half = Math.floor(maxBtns / 2)
    let start = Math.max(1, currentPage - half)
    let end = Math.min(pages, start + maxBtns - 1)
    start = Math.max(1, Math.min(start, end - maxBtns + 1))
    const out = []
    for (let p = start; p <= end; p++) out.push(p)
    return out
  }, [currentPage, pages])

  const handleRemoved = (_adId, { removeCar, carId }) => {
    if (removeCar) {
      if (items.length === 1 && currentPage > 1) {
        setSearchParams({ page: String(currentPage - 1) })
      } else {
        setRefetchTick(t => t + 1)
      }
    } else {
      setItems(prev =>
        prev.map(it => (it.id === carId ? { ...it, adId: null, price: it.price || 'Cena nije dostupna' } : it))
      )
    }
  }

  const handleRented = (adId) => {
    setRefetchTick(t => t + 1)
  }

  const goTo = (p) => {
    const np = Math.min(Math.max(1, p), Math.max(1, pages))
    if (np !== currentPage) setSearchParams({ page: String(np) })
  }

  return (
    <div>
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-xl font-semibold">Vozila</h3>
          <p className="text-sm opacity-70">
            Strana {currentPage} / {pages} • Ukupno {total}
          </p>
        </div>

        <Pagination
          page={currentPage}
          pages={pages}
          canPrev={canPrev}
          canNext={canNext}
          pageNumbers={pageNumbers}
          onChange={goTo}
          disabled={loading}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <div key={i} className="h-72 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : items.length === 0 ? (
        <div className="opacity-75">Trenutno nema dostupnih vozila.</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((v) => (
              <VehicleCard
                key={v.id}
                id={v.id}
                adId={v.adId}
                name={v.name}
                description={v.description}
                price={v.price}
                image={v.image}
                onRemoved={handleRemoved}
                onRented={handleRented}
              />
            ))}
          </div>

          <div className="mt-8">
            <Pagination
              page={currentPage}
              pages={pages}
              canPrev={canPrev}
              canNext={canNext}
              pageNumbers={pageNumbers}
              onChange={goTo}
              disabled={loading}
            />
          </div>
        </>
      )}
    </div>
  )
}

function Pagination ({ page, pages, canPrev, canNext, pageNumbers, onChange, disabled }) {
  if (pages <= 1) return null
  const base =
    'px-3 py-1 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'
  const active = 'px-3 py-1 rounded bg-blue-600 text-white border border-blue-600'

  return (
    <div className="flex items-center gap-2">
      <button className={base} disabled={!canPrev || disabled} onClick={() => onChange(1)}>
        « Prva
      </button>
      <button className={base} disabled={!canPrev || disabled} onClick={() => onChange(page - 1)}>
        ‹ Prethodna
      </button>

      {pageNumbers[0] > 1 && <span className="px-2">…</span>}
      {pageNumbers.map((p) => (
        <button
          key={p}
          className={p === page ? active : base}
          disabled={p === page || disabled}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      {pageNumbers[pageNumbers.length - 1] < pages && <span className="px-2">…</span>}

      <button className={base} disabled={!canNext || disabled} onClick={() => onChange(page + 1)}>
        Sledeća ›
      </button>
      <button className={base} disabled={!canNext || disabled} onClick={() => onChange(pages)}>
        Poslednja »
      </button>
    </div>
  )
}

function sanitizePage (val) {
  const n = parseInt(val || '1', 10)
  return Number.isFinite(n) && n > 0 ? n : 1
}
