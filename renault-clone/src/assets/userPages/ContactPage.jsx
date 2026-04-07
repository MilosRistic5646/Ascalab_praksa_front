import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { api } from '@/lib/api'

const MAX_MESSAGE = 2000

const ContactPage = () => {
  const [loading, setLoading] = useState(false)
  const [chars, setChars] = useState(0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    const name = e.target.name.value.trim()
    const email = e.target.email.value.trim()
    const message = e.target.message.value.trim()
    const phone = e.target.phone?.value.trim() || ''
    const subject = e.target.subject?.value.trim() || ''
    const honeypot = e.target.company?.value || ''

    if (honeypot) return // bot

    if (!name || !email || !message) {
      toast.warn('Popunite sva obavezna polja.')
      return
    }
    if (message.length > MAX_MESSAGE) {
      toast.warn(`Poruka je preduga (maks ${MAX_MESSAGE} znakova).`)
      return
    }

    setLoading(true)
    try {
      await api.post('/messages', {
        name,
        email,
        message,
        phone,
        subject,
        date: new Date().toISOString()
      })

      toast.success('Poruka je uspešno poslata!')
      e.target.reset()
      setChars(0)
    } catch (error) {
      console.error('Greška pri slanju:', error)
      const msg =
        error?.response?.data?.error ||
        error?.message ||
        'Greška pri konekciji sa serverom.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-white min-h-screen flex flex-col">
      <div className="container mx-auto py-12 px-4 flex-grow">
        <h2 className="text-3xl font-bold mb-2 text-center">Kontaktirajte nas</h2>
        <p className="text-center mb-8 opacity-80">Pošaljite nam poruku e-poštom, odgovorićemo u najkraćem roku.</p>

        <form onSubmit={handleSubmit} className="max-w-xl mx-auto bg-gray-50 dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
          {/* honeypot anti-bot */}
          <input name="company" className="hidden" tabIndex={-1} autoComplete="off" />

          <div>
            <label className="block mb-1 font-semibold">Ime i prezime *</label>
            <input
              name="name"
              required
              className="w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Email *</label>
            <input
              name="email"
              type="email"
              required
              className="w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Telefon (opciono)</label>
            <input
              name="phone"
              type="tel"
              className="w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
              disabled={loading}
              placeholder="+381 64 123 4567"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Naslov (opciono)</label>
            <input
              name="subject"
              className="w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
              disabled={loading}
              placeholder="Upit za vozilo / servis / ostalo"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Poruka *</label>
            <textarea
              name="message"
              required
              rows="6"
              maxLength={MAX_MESSAGE}
              onChange={(e) => setChars(e.target.value.length)}
              className="w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
              disabled={loading}
            />
            <div className="text-right text-sm opacity-70 mt-1">
              {chars}/{MAX_MESSAGE}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white font-semibold py-2 px-4 rounded ${
              loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Slanje…' : 'Pošalji'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ContactPage
