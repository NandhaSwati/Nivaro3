import { Header } from "./components/Header"
import { HeroSection } from "./components/HeroSection"
import { ServiceCategories } from "./components/ServiceCategories"
import { HowItWorks } from "./components/HowItWorks"
import { ServiceProviderProfile } from "./components/ServiceProviderProfile"
import { BlogResources } from "./components/BlogResources"
import { HelperOnboarding } from "./components/HelperOnboarding"
import { Footer } from "./components/Footer"
import React, { useCallback, useEffect, useRef, useState } from 'react'
import Login from './components/Login'
import Register from './components/Register'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import BookPage from './pages/BookPage'
import ProfilePage from './pages/ProfilePage'
import ServiceDetailPage from './pages/ServiceDetailPage'
import PaymentPage from './pages/PaymentPage'
import BlogPage from './pages/BlogPage'

const BOOKING_ACTION_SIGNAL_KEY = 'booking_action_signal'

export default function App() {
  const [authModal, setAuthModal] = useState<null | 'login' | 'register'>(null)
  const [bookingToast, setBookingToast] = useState<{ message: string; detail?: string } | null>(null)
  const [userRole, setUserRole] = useState<string | null>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastHandledSignalRef = useRef<number>(0)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const syncRole = () => {
      try {
        const raw = localStorage.getItem('auth_user')
        if (!raw) {
          setUserRole(null)
          return
        }
        const parsed = JSON.parse(raw)
        const role = typeof parsed?.role === 'string' ? parsed.role : null
        setUserRole(role)
      } catch {
        setUserRole(null)
      }
    }

    syncRole()
    window.addEventListener('authChanged', syncRole)
    window.addEventListener('storage', syncRole)
    return () => {
      window.removeEventListener('authChanged', syncRole)
      window.removeEventListener('storage', syncRole)
    }
  }, [])

  const isHelper = (userRole || '').toLowerCase() === 'helper'
  const showToast = useCallback((message: string, detail?: string) => {
    setBookingToast({ message, detail })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setBookingToast(null), 6000)
  }, [])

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
    if (typeof window === 'undefined') return
    const pending = sessionStorage.getItem('booking_success_notice')
    if (!pending) return
    sessionStorage.removeItem('booking_success_notice')
    try {
      const data = JSON.parse(pending)
      const modeLabel = data?.mode === 'schedule' ? 'scheduled' : 'booked'
      const whenLabel = data?.scheduledAt ? ` for ${new Date(data.scheduledAt).toLocaleString()}` : ''
      showToast('Booking confirmed!', `${data?.service || 'Service'} with ${data?.helper || 'helper'} ${modeLabel}${whenLabel}.`)
    } catch {
      showToast('Booking confirmed!', 'Your service is booked successfully.')
    }
  }, [showToast])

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

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || isHelper) return

    const getCurrentUser = () => {
      try {
        return JSON.parse(localStorage.getItem('auth_user') || 'null')
      } catch {
        return null
      }
    }

    const processPayload = (payload: any) => {
      if (!payload) return
      if (payload.timestamp && payload.timestamp <= lastHandledSignalRef.current) return
      const authUser = getCurrentUser()
      if (!authUser || (authUser.role || '').toLowerCase() !== 'user') return
      const currentUserId = authUser?.id || authUser?._id || authUser?.userId || authUser?.user_id
      const matchesId = currentUserId && payload.userId && String(currentUserId) === String(payload.userId)
      const matchesEmail = authUser?.email && payload.userEmail && authUser.email.toLowerCase() === String(payload.userEmail).toLowerCase()
      if (!matchesId && !matchesEmail) return
      lastHandledSignalRef.current = payload.timestamp || Date.now()
      if (payload.action === 'accept' && payload.bookingId) {
        const params = new URLSearchParams()
        params.set('bookingId', String(payload.bookingId))
        if (payload.serviceId) params.set('serviceId', String(payload.serviceId))
        if (payload.helperId) params.set('helperId', String(payload.helperId))
        if (payload.amount_cents && Number.isFinite(Number(payload.amount_cents))) {
          const rupees = Math.max(0, Math.round(Number(payload.amount_cents) / 100))
          params.set('amount', String(rupees))
        }
        if (payload.scheduled_at) params.set('scheduledAt', payload.scheduled_at)
        window.location.href = `/payment?${params.toString()}`
      } else if (payload.action === 'reject') {
        showToast('Helper unavailable', 'Helper is busy, please choose another helper.')
      }
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== BOOKING_ACTION_SIGNAL_KEY || !event.newValue) return
      try {
        processPayload(JSON.parse(event.newValue))
      } catch {/* ignore parse errors */}
    }

    const handleCustomEvent = (event: Event) => {
      processPayload((event as CustomEvent<any>).detail)
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener('bookingActionSignal', handleCustomEvent as EventListener)

    const existing = localStorage.getItem(BOOKING_ACTION_SIGNAL_KEY)
    if (existing) {
      try {
        processPayload(JSON.parse(existing))
      } catch {/* ignore */}
    }

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('bookingActionSignal', handleCustomEvent as EventListener)
    }
  }, [isHelper, showToast])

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
      <HeroSection isHelper={isHelper} />

      {/* Service Categories */}
      {!isHelper && <ServiceCategories />}
      
      {/* How It Works */}
      <HowItWorks />
      
      {/* Service Provider Profile Example */}
      {!isHelper && <ServiceProviderProfile />}
      
      {/* Blog & Resources */}
      <BlogResources />
      
      {/* Helper Onboarding */}
      <HelperOnboarding />
      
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