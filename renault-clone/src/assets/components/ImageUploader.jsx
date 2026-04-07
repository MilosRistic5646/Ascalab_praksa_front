import React, { useState } from 'react'
import axios from 'axios'

export default function ImageUploader({ onUploaded }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('image', file)
      const { data } = await axios.post('/api/upload/image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      onUploaded?.(data.url)
    } catch (err) {
      setError(err?.response?.data?.error || err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <input type="file" accept="image/*" onChange={handleChange} disabled={loading} />
      {loading && <small>Otpremanje…</small>}
      {error && <small style={{ color: 'crimson' }}>{error}</small>}
    </div>
  )
}
