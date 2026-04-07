import React from 'react'

const Section = ({ title, content, image, reverse = false }) => {
  const fallbackImg = '/slike/default.jpg'
  const imgSrc = image || fallbackImg

  return (
    <div
      className={`flex flex-col md:flex-row items-center py-12 ${
        reverse ? 'md:flex-row-reverse' : ''
      }`}
    >
      <div className="w-full md:w-1/2 px-6 mb-6 md:mb-0">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{title}</h2>
        <p className="text-gray-700 dark:text-gray-300 mt-4">{content}</p>
      </div>
      <div className="w-full md:w-1/2 flex justify-center">
        <img
          src={imgSrc}
          alt={title}
          loading="lazy"
          className="w-64 h-64 object-cover rounded-lg shadow-md"
          onError={(e) => {
            console.warn(`Greška pri učitavanju slike: ${imgSrc}`)
            e.currentTarget.src = fallbackImg
          }}
        />
      </div>
    </div>
  )
}

export default Section
