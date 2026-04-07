// src/App.jsx
import React, { useContext } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import Header from '@/assets/components/Header'
import Footer from '@/assets/components/Footer'
import Carousel from '@/assets/components/Carousel'

// Liste – neka same komponente vuku podatke sa backenda
import VehicleList from '@/assets/components/VehicleList'
import HomeVehicleList from '@/assets/components/HomeVehicleList'

// Stranice
import Home from '@/assets/userPages/Home'
import VehiclePage from '@/assets/userPages/VehiclePage'
import ServicesPage from '@/assets/userPages/ServicePage'
import ContactPage from '@/assets/userPages/ContactPage'
import LoginForm from '@/assets/components/LoginForm'
import RegisterPage from '@/assets/userPages/Register'
import Seemore from '@/assets/userPages/Seemore'
import SeeProfile from '@/assets/components/SeeProfile'
import ReservedAds from '@/assets/adminPages/ReservedAds'
import AddAd from '@/assets/ownerPages/AddAd'
import EditProfile from '@/assets/userPages/EditProfile'

import { UserContext } from '@/assets/context/UserContext'

// Guard-ovi
const RequireAuth = ({ children }) => {
  const { user } = useContext(UserContext)
  return user ? children : <Navigate to="/login" replace />
}

const RequireAdmin = ({ children }) => {
  const { user } = useContext(UserContext)
  return user?.role === 'admin' ? children : <Navigate to="/" replace />
}

const App = () => {
  return (
    <Router>
      {/* ⬇️ KLJUČNO: flex kolona + min-h-screen */}
      <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
        <Header />

        {/* ⬇️ KLJUČNO: main je flex-1 (gura footer na dno) */}
        <main className="flex-1">
          <Routes>
            {/* Home: Carousel + 3 najnovija vozila (komponente same vuku podatke) */}
            <Route
              path="/"
              element={
                <Home
                  carousel={<Carousel />}
                  vehicles={<HomeVehicleList />}
                />
              }
            />

            {/* Lista svih vozila */}
            <Route
              path="/vehicles"
              element={<VehiclePage vehicles={<VehicleList />} />}
            />

            {/* Detalji vozila */}
            <Route path="/vehicles/:id" element={<Seemore />} />

            {/* Statičke / forms stranice */}
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/profile" element={<SeeProfile />} />
            <Route path="/edit-profile" element={<EditProfile />} />

            {/* Admin */}
            <Route
              path="/reserved-ads"
              element={
                <RequireAdmin>
                  <ReservedAds />
                </RequireAdmin>
              }
            />

            {/* Dodavanje oglasa – zahteva login */}
            <Route
              path="/addad"
              element={
                <RequireAuth>
                  <AddAd />
                </RequireAuth>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Toastovi mogu biti bilo gde; ostavimo ih iznad footera */}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          pauseOnHover
          draggable
          pauseOnFocusLoss
        />

        <Footer />
      </div>
    </Router>
  )
}

export default App
