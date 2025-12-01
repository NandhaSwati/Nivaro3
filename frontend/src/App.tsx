import { Header } from "./components/Header"
import { HeroSection } from "./components/HeroSection"
import { ServiceCategories } from "./components/ServiceCategories"
import { HowItWorks } from "./components/HowItWorks"
import { ServiceProviderProfile } from "./components/ServiceProviderProfile"
import { UserDashboard } from "./components/UserDashboard"
import { BlogResources } from "./components/BlogResources"
import { HelperOnboarding } from "./components/HelperOnboarding"
import { Footer } from "./components/Footer"
import React, { useEffect, useState } from 'react'
import Login from './components/Login'
import Register from './components/Register'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import BookPage from './pages/BookPage'
import ProfilePage from './pages/ProfilePage'
import ServiceDetailPage from './pages/ServiceDetailPage'
import PaymentPage from './pages/PaymentPage'
import BlogPage from './pages/BlogPage'

export default function App() {
  const [authModal, setAuthModal] = useState<null | 'login' | 'register'>(null)
  const [bookingToast, setBookingToast] = useState<{ message: string; detail?: string } | null>(null)

  useEffect(() => {
    const openHandler = (e: any) => {
      const detail = e?.detail || null
      if (detail === 'login' || detail === 'register') setAuthModal(detail)
    }
    const authChanged = () => setAuthModal(null)
    window.addEventListener('openAuth', openHandler as EventListener)
    window.addEventListener('authChanged', authChanged)

    return () => {
      window.removeEventListener('openAuth', openHandler as EventListener)
      window.removeEventListener('authChanged', authChanged)
    }
  }, [])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    if (typeof window !== 'undefined') {
      const pending = sessionStorage.getItem('booking_success_notice')
      if (pending) {
        sessionStorage.removeItem('booking_success_notice')
        try {
          const data = JSON.parse(pending)
          const modeLabel = data?.mode === 'schedule' ? 'scheduled' : 'booked'
          const whenLabel = data?.scheduledAt ? ` for ${new Date(data.scheduledAt).toLocaleString()}` : ''
          setBookingToast({
            message: 'Booking confirmed!',
            detail: `${data?.service || 'Service'} with ${data?.helper || 'helper'} ${modeLabel}${whenLabel}.`,
          })
        } catch {
          setBookingToast({ message: 'Booking confirmed!', detail: 'Your service is booked successfully.' })
        }
        timer = setTimeout(() => setBookingToast(null), 6000)
      }
    }
    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.location.pathname !== '/') return
    const hash = window.location.hash.replace('#', '')
    if (!hash) return
    // allow content to render before scrolling
    requestAnimationFrame(() => {
      const el = document.getElementById(hash)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  // Simple path-based routing for login/register pages
  if (typeof window !== 'undefined') {
    const path = window.location.pathname
    if (path === '/login') return <LoginPage />
    if (path === '/register') return <RegisterPage />
    if (path === '/book') return <BookPage />
    if (path === '/profile') return <ProfilePage />
    if (path === '/blog') return <BlogPage />
    if (path.startsWith('/services/')) return <ServiceDetailPage />
    if (path === '/payment') return <PaymentPage />
  }
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <Header />
      
      {/* Hero Section */}
      <HeroSection />

      {/* Service Categories */}
      <ServiceCategories />
      
      {/* How It Works */}
      <HowItWorks />
      
      {/* Service Provider Profile Example */}
      <ServiceProviderProfile />
      
      {/* Blog & Resources */}
      <BlogResources />
      
      {/* Helper Onboarding */}
      <HelperOnboarding />
      
      {/* User Dashboard */}
      <UserDashboard />
      
      {/* Footer */}
      <Footer />
      {authModal === 'login' && <Login onClose={() => setAuthModal(null)} />}
      {authModal === 'register' && <Register onClose={() => setAuthModal(null)} />}
      {bookingToast && (
        <div className="fixed top-4 right-4 z-50 w-80 rounded-2xl border border-green-100 bg-white shadow-2xl px-5 py-4">
          <p className="text-sm font-semibold text-green-700">{bookingToast.message}</p>
          {bookingToast.detail && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{bookingToast.detail}</p>}
        </div>
      )}
    </div>
  )
}