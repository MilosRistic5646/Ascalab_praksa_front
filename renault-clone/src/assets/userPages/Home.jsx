// src/assets/pages/Home.jsx
import React from 'react'

const Home = ({ carousel, vehicles }) => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Carousel sekcija */}
      <section>{carousel}</section>

      {/* Naša Vozila sekcija */}
      <section className="container mx-auto py-12 px-4">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8 text-center">
          Neka od naših vozila
        </h2>
        {vehicles ? (
          vehicles
        ) : (
          <p className="text-center text-gray-600 dark:text-gray-400">
            Trenutno nema vozila na raspolaganju.
          </p>
        )}
      </section>
    </div>
  )
}

export default Home
