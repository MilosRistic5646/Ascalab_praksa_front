import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '@/assets/context/UserContext'

const LoginForm = () => {
  const navigate = useNavigate()
  const { login } = useUser()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e?.preventDefault?.()
    setError('')

    if (!email || !password) {
      setError('Unesite email i lozinku.')
      return
    }

    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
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
    <div className="flex justify-center items-center min-h-[calc(100vh-200px)] bg-gray-100 dark:bg-gray-900">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded shadow-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-white">
          Prijava
        </h2>

        {error && <div className="mb-4 text-red-500 text-center">{error}</div>}

        <input
          type="email"
          placeholder="Email adresa"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring focus:ring-blue-300 mb-4"
        />

        <input
          type="password"
          placeholder="Lozinka"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring focus:ring-blue-300 mb-6"
        />

        <button
          type="submit"
          disabled={!email || !password || loading}
          className={`w-full font-semibold py-2 rounded-lg transition ${
            !email || !password || loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {loading ? 'Prijavljivanje...' : 'Prijavi se'}
        </button>

        <div className="mt-4 text-center">
          <p className="text-gray-600 dark:text-gray-300">
            Nemate nalog?
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="text-blue-500 hover:underline ml-1"
            >
              Registrujte se
            </button>
          </p>
        </div>
      </form>
    </div>
  )
}

export default LoginForm
