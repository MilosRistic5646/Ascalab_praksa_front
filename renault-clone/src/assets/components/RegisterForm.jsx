import React, { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserContext } from '@/assets/context/UserContext'
import { api } from '@/lib/api'

const RegisterForm = () => {
  const navigate = useNavigate()
  const { login } = useContext(UserContext)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.email || !formData.password) {
      setError('Sva polja su obavezna.')
      return
    }

    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', formData)

      localStorage.setItem('token', data.token)
      login(data.user)

      navigate('/')
    } catch (err) {
      console.error('Greška pri registraciji:', err)
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        'Došlo je do greške. Pokušajte ponovo.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto p-4 bg-white dark:bg-gray-800 shadow-md rounded"
    >
      <h2 className="text-2xl font-bold mb-4 text-center text-gray-800 dark:text-white">
        Registracija
      </h2>

      {error && <div className="mb-4 text-red-500 text-center">{error}</div>}

      {/* Ime i prezime */}
      <div className="mb-4">
        <label htmlFor="name" className="block text-gray-700 dark:text-gray-300">
          Ime i prezime
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full p-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded"
          required
        />
      </div>

      {/* Email */}
      <div className="mb-4">
        <label htmlFor="email" className="block text-gray-700 dark:text-gray-300">
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="w-full p-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded"
          required
        />
      </div>

      {/* Lozinka */}
      <div className="mb-4">
        <label htmlFor="password" className="block text-gray-700 dark:text-gray-300">
          Lozinka
        </label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          className="w-full p-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition"
      >
        {loading ? 'Registrujem...' : 'Registruj se'}
      </button>
    </form>
  )
}

export default RegisterForm
