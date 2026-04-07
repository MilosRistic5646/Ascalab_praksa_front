// src/assets/pages/RegisterPage.jsx
import React from 'react'
import { toast } from 'react-toastify'
import RegisterForm from '../components/RegisterForm'
import { api } from '@/lib/api'

const RegisterPage = () => {
  const handleRegister = async (formData) => {
    try {
      const payload = {
        name: formData.name,
        email: formData.username,
        password: formData.password,
      }

      await api.post('/auth/register', payload)

      toast.success('Uspešno ste se registrovali!')
    } catch (error) {
      console.error('Greška pri registraciji:', error)
      const msg =
        error?.response?.data?.error ||
        error?.message ||
        'Došlo je do greške pri registraciji.'
      toast.error(msg)
    }
  }

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen">
      <main className="py-8">
        <RegisterForm onSubmit={handleRegister} />
      </main>
    </div>
  )
}

export default RegisterPage
