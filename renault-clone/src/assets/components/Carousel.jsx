import React, { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '@/lib/api'

const AUTO_MS = 5000

function normalizeSlides(payload) {
  let arr = []

  if (payload && Array.isArray(payload.images)) {
    arr = payload.images
  } else if (Array.isArray(payload)) {
    arr = payload
  } else if (payload && Array.isArray(payload.data?.images)) {
    arr = payload.data.images
  }

  const out = []
  for (const item of arr) {
    if (!item) continue
    if (typeof item === 'string') {
      out.push(item)
    } else if (typeof item.image === 'string') {
      out.push(item.image)
    } else if (typeof item.url === 'string') {
      out.push(item.url)
    }
  }

  return [...new Set(out.filter(Boolean))]
}

export default function Carousel () {
  const [slides, setSlides] = useState([])
  const [idx, setIdx] = useState(0)
  const timerRef = useRef(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const { data } = await api.get('/carousel')
        const norm = normalizeSlides(data)
        if (alive) setSlides(norm)
        if (!norm?.length) {
          console.warn('[Carousel] Nema slika iz /api/carousel. Odgovor je:', data)
        }
      } catch (e) {
        console.error('[Carousel] Greška pri učitavanju:', e)
        if (alive) setSlides([])
      }
    })()
    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (!slides.length) return
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setIdx(prev => (prev + 1) % slides.length)
    }, AUTO_MS)
    return () => clearInterval(timerRef.current)
  }, [slides])

  const go = (n) => {
    if (!slides.length) return
    setIdx((prev) => (prev + n + slides.length) % slides.length)
  }

  const current = useMemo(() => slides[idx] || null, [slides, idx])

  if (!slides.length) {
    return (
      <div className="w-full h-56 md:h-72 lg:h-80 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
    )
  }

  return (
    <div className="relative w-full h-56 md:h-72 lg:h-80 overflow-hidden rounded-xl">
      {/* slajdovi */}
      {slides.map((src, i) => (
        <img
          key={src + i}
          src={src}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            i === idx ? 'opacity-100' : 'opacity-0'
          }`}
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
      ))}

      {/* kontrole */}
      <button
        type="button"
        aria-label="Prev"
        onClick={() => go(-1)}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full w-9 h-9 grid place-items-center"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next"
        onClick={() => go(1)}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full w-9 h-9 grid place-items-center"
      >
        ›
      </button>

      {/* indikator tačkice */}
      <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`w-2.5 h-2.5 rounded-full ${i === idx ? 'bg-white' : 'bg-white/50'}`}
            aria-label={`Go to slide ${i+1}`}
          />
        ))}
      </div>
    </div>
  )
}
