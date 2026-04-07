import React, { createContext, useContext, useEffect, useState } from 'react'
import { api } from '@/lib/api'

export const UserContext = createContext(null)

export function UserProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { data } = await api.get('/auth/me')
        if (mounted) setUser(data.user)
      } catch (_e) {
        if (mounted) setUser(null) 
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password })
      setUser(data.user)
      return { ok: true, user: data.user }
    } catch (e) {
      const msg = e?.response?.data?.error || e.message || 'Greška pri prijavi'
      return { ok: false, error: msg }
    }
  }

  const register = async (name, email, password) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password })
      setUser(data.user)
      return { ok: true, user: data.user }
    } catch (e) {
      const msg = e?.response?.data?.error || e.message || 'Greška pri registraciji'
      return { ok: false, error: msg }
    }
  }

  const logout = async () => {
    try { await api.post('/auth/logout') } catch {}
    setUser(null)
  }

  return (
    <UserContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)
