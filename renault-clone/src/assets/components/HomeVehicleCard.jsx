import React from 'react'

const VehicleCard = ({ car, name, description, price, image }) => {
  const carName = car ? `${car.brand || ''} ${car.model || ''}`.trim() : name
  const carDesc = car?.description || description || ''
  const carPrice = car?.price || price
  const carImage =
    (car?.images && car.images.length > 0 && car.images[0]) ||
    image ||
    '/slike/default.jpg'

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
      <img
        src={carImage}
        alt={carName}
        className="w-full h-48 object-cover rounded-t-lg"
        onError={(e) => {
          console.warn(`Greška pri učitavanju slike: ${carImage}`)
          e.currentTarget.src = '/slike/default.jpg'
        }}
      />
      <div className="mt-4">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
          {carName || 'Nepoznat automobil'}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mt-2">{carDesc}</p>
        <p className="text-lg font-bold text-gray-800 dark:text-white mt-4">
          Cena: {carPrice ? `${carPrice} €/dan` : 'N/A'}
        </p>
      </div>
    </div>
  )
}

export default VehicleCard
