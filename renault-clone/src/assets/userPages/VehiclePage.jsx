import React from 'react'
import { useNavigate } from 'react-router-dom'
import VehicleList from '@/assets/components/VehicleList'
import { useUser } from '@/assets/context/UserContext'

const VehiclePage = () => {
  const navigate = useNavigate()
  const { user } = useUser() || {}

  const isAdmin = user?.role === 'admin'

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="mb-6 flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white">
          Naša vozila
        </h2>

        {isAdmin && (
          <button
            type="button"
            onClick={() => navigate('/addad')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition"
          >
           Dodaj oglas
          </button>
        )}
      </div>

      <VehicleList />
    </div>
  )
}

export default VehiclePage
