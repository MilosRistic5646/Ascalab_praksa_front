// src/assets/userPages/EditProfile.jsx
import { useContext, useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { UserContext } from '@/assets/context/UserContext'
import { useNavigate } from 'react-router-dom'

const EditProfile = () => {
  const { user, updateUser } = useContext(UserContext)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
      })
    }
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    if (!form.name.trim() || !form.email.trim()) {
      toast.warn('Ime i email su obavezni.')
      return
    }

    setLoading(true)
    try {
      await updateUser({
        name: form.name.trim(),
        email: form.email.trim(),
      })
      toast.success('Profil je ažuriran.')
      navigate('/profile')
    } catch (error) {
      console.error('Greška pri ažuriranju profila:', error)
      toast.error('Greška pri ažuriranju profila.')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
          Niste prijavljeni.
        </h1>
      </div>
    )
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded shadow-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-white">
          Izmeni profil
        </h2>

        <label className="block mb-2 text-gray-700 dark:text-gray-300">Ime i prezime</label>
        <input
          name="name"
          type="text"
          placeholder="Ime i prezime"
          value={form.name}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 mb-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring focus:ring-blue-300"
          disabled={loading}
        />

        <label className="block mb-2 text-gray-700 dark:text-gray-300">Email</label>
        <input
          name="email"
          type="email"
          placeholder="email@primer.com"
          value={form.email}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 mb-6 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring focus:ring-blue-300"
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white font-semibold py-2 rounded-lg transition ${
            loading ? 'bg-yellow-300 cursor-not-allowed' : 'bg-yellow-500 hover:bg-yellow-600'
          }`}
        >
          {loading ? 'Čuvam...' : 'Sačuvaj izmene'}
        </button>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
          Napomena: Promena lozinke se radi na zasebnoj stranici (bez prikaza trenutne lozinke).
        </p>
      </form>
    </div>
  )
}

export default EditProfile
