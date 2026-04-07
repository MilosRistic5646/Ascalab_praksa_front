// src/lib/api.js
import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api'

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
})

// ubaci Bearer token ako postoji (fallback pored cookie-ja)
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('token')
  if (t && !cfg.headers.Authorization) {
    cfg.headers.Authorization = `Bearer ${t}`
  }
  console.log('[API] →', cfg.method?.toUpperCase(), cfg.url)
  return cfg
})

api.interceptors.response.use(
  (res) => { console.log('[API] ←', res.config.method?.toUpperCase(), res.config.url, res.status); return res },
  (err) => { console.error('[API] ✖', err?.config?.method?.toUpperCase(), err?.config?.url, err?.response?.status, err?.response?.data || err.message); return Promise.reject(err) }
)
