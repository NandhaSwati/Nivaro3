import React, { useEffect, useRef, useState } from 'react'
import { bookingsApi, helpersApi } from '../lib/api'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'

type SectionKey = 'account' | 'bookings' | 'addresses'

type SavedAddress = {
  id: string
  label: string
  fullAddress: string
  instructions?: string | null
  createdAt?: string
  isDefault?: boolean
}

type AddressFormState = {
  label: string
  address: string
  instructions: string
}

const BOOKING_ACTION_SIGNAL_KEY = 'booking_action_signal'

const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<any>(null)
  const [role, setRole] = useState<string | null>(null)
  const [bookings, setBookings] = useState<any[]>([])
  const [activeSection, setActiveSection] = useState<SectionKey>('account')
  const [bookingFilter, setBookingFilter] = useState<'pending' | 'completed'>('pending')
  const [addresses, setAddresses] = useState<SavedAddress[]>([])
  const [addressFormOpen, setAddressFormOpen] = useState(false)
  const [addressForm, setAddressForm] = useState<AddressFormState>({ label: '', address: '', instructions: '' })
  const [addressError, setAddressError] = useState<string | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [helperProfile, setHelperProfile] = useState<any>(null)
  const [helperSelfId, setHelperSelfId] = useState<number | null>(null)
  const [pendingRequests, setPendingRequests] = useState<any[]>([])
  const [pendingLoading, setPendingLoading] = useState(false)
  const [pendingError, setPendingError] = useState<string | null>(null)
  const [respondingBookingId, setRespondingBookingId] = useState<number | null>(null)
  const [respondingAction, setRespondingAction] = useState<'accept' | 'reject' | null>(null)

  const fileRef = useRef<HTMLInputElement | null>(null)
  const addressesHydrated = useRef(false)
  const helperPendingInterval = useRef<ReturnType<typeof setInterval> | null>(null)

  const helperView = (role || user?.role) === 'helper'
  const userAddress = user?.address || user?.addressLine1 || user?.location || ''

  useEffect(() => {
    const rawUser = localStorage.getItem('auth_user')
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser)
        setUser(parsed)
        if (parsed?.role) setRole(parsed.role)
      } catch {
        setUser(null)
      }
    }

    try {
      const cached = JSON.parse(localStorage.getItem('bookings') || '[]')
      if (Array.isArray(cached)) setBookings(cached)
    } catch {
      setBookings([])
    }

    const storedPhoto = localStorage.getItem('profile_photo')
    if (storedPhoto) setPhoto(storedPhoto)

    const onBookingsChanged = () => {
      try {
        const cached = JSON.parse(localStorage.getItem('bookings') || '[]')
        if (Array.isArray(cached)) setBookings(cached)
      } catch {
        /* ignore */
      }
    }

    window.addEventListener('bookingsChanged', onBookingsChanged)
    return () => window.removeEventListener('bookingsChanged', onBookingsChanged)
  }, [])

  useEffect(() => {
    if (!helperView) {
      setHelperProfile(null)
      setHelperSelfId(null)
      return
    }

    let cancelled = false
    helpersApi.getMe()
      .then((res: any) => {
        if (cancelled) return
        const helperRecord = res?.helper || res?.data?.helper || null
        setHelperProfile(helperRecord)
        setHelperSelfId(helperRecord?.id ?? helperRecord?.helper_id ?? null)
      })
      .catch(() => {
        if (!cancelled) {
          setHelperProfile(null)
          setHelperSelfId(null)
        }
      })

    return () => {
      cancelled = true
    }
  }, [helperView])

  useEffect(() => {
    const helperId = helperProfile?.id ?? helperSelfId
    if (!helperView) {
      setPendingRequests([])
      setPendingError(null)
      if (helperPendingInterval.current) {
        clearInterval(helperPendingInterval.current)
        helperPendingInterval.current = null
      }
      return
    }

    let cancelled = false
    const fetchPending = async (initial = false) => {
      if (initial) setPendingLoading(true)
      try {
        const res = helperId
          ? await bookingsApi.pendingForHelper(helperId)
          : await bookingsApi.pendingForCurrentHelper()
        if (cancelled) return
        const rows = res?.bookings || []
        setPendingRequests(rows)
        mergeBookingsCache(rows)
        if (!helperId && typeof res?.helperId === 'number') {
          setHelperSelfId(res.helperId)
        }
        setPendingError(null)
      } catch (err: any) {
        if (cancelled) return
        setPendingError(err?.message || 'Unable to load pending requests')
      } finally {
        if (!cancelled) setPendingLoading(false)
      }
    }

    fetchPending(true)
    if (helperPendingInterval.current) {
      clearInterval(helperPendingInterval.current)
    }
    helperPendingInterval.current = setInterval(() => fetchPending(false), 8000)

    return () => {
      cancelled = true
      if (helperPendingInterval.current) {
        clearInterval(helperPendingInterval.current)
        helperPendingInterval.current = null
      }
    }
  }, [helperProfile?.id, helperSelfId, helperView])

  useEffect(() => {
    if (addressesHydrated.current) return
    try {
      const raw = localStorage.getItem('saved_addresses')
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length) {
          setAddresses(parsed)
          addressesHydrated.current = true
          return
        }
      }
    } catch (err) {
      console.warn('Unable to read saved addresses', err)
    }

    if (userAddress) {
      const fallback: SavedAddress = {
        id: crypto?.randomUUID?.() || String(Date.now()),
        label: 'Primary',
        fullAddress: userAddress,
        instructions: null,
        createdAt: new Date().toISOString(),
        isDefault: true,
      }
      persistAddresses([fallback])
    }
    addressesHydrated.current = true
  }, [userAddress])

  function onPickPhoto() {
    fileRef.current?.click()
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = () => {
      const data = String(reader.result || '')
      localStorage.setItem('profile_photo', data)
      setPhoto(data)
    }
    reader.readAsDataURL(f)
  }

  function persistBookings(next: any[]) {
    setBookings(next)
    localStorage.setItem('bookings', JSON.stringify(next))
    window.dispatchEvent(new Event('bookingsChanged'))
  }

  function mergeBookingsCache(updates: any[]) {
    if (!Array.isArray(updates) || !updates.length) return
    setBookings(prev => {
      const keyFor = (entry: any) => String(entry?.id || entry?._id || entry?.booking_id || entry?.bookingId || '')
      const map = new Map<string, any>()
      prev.forEach(entry => {
        const key = keyFor(entry)
        if (key) map.set(key, entry)
      })
      updates.forEach(entry => {
        const key = keyFor(entry)
        if (key) map.set(key, entry)
      })
      const merged = Array.from(map.values())
      localStorage.setItem('bookings', JSON.stringify(merged))
      window.dispatchEvent(new Event('bookingsChanged'))
      return merged
    })
  }

  function broadcastBookingAction(booking: any, action: 'accept' | 'reject') {
    if (typeof window === 'undefined' || !booking) return
    const bookingId = Number(booking?.id || booking?.booking_id || booking?.bookingId || 0)
    if (!Number.isFinite(bookingId) || bookingId <= 0) return
    const payload = {
      action,
      bookingId,
      serviceId: booking?.service_id || booking?.serviceId || booking?.service?.id || null,
      helperId: booking?.helper_id || booking?.helperId || helperSelfId || helperProfile?.id || null,
      userId: booking?.user_id || booking?.userId || booking?.requester_id || booking?.client_id || null,
      userEmail: booking?.user_email || booking?.userEmail || booking?.requester_email || null,
      amount_cents: booking?.amount_cents ?? booking?.amountCents ?? null,
      scheduled_at: booking?.scheduled_at || booking?.scheduledAt || null,
      timestamp: Date.now(),
    }
    try {
      localStorage.setItem(BOOKING_ACTION_SIGNAL_KEY, JSON.stringify(payload))
    } catch (err) {
      console.warn('Unable to persist booking action signal', err)
    }
    window.dispatchEvent(new CustomEvent('bookingActionSignal', { detail: payload }))
  }

  function persistAddresses(next: SavedAddress[]) {
    setAddresses(next)
    localStorage.setItem('saved_addresses', JSON.stringify(next))
  }

  function resetAddressForm() {
    setAddressForm({ label: '', address: '', instructions: '' })
    setAddressError(null)
  }

  function handleAddressSubmit(e: React.FormEvent) {
    e.preventDefault()
    const label = addressForm.label.trim()
    const address = addressForm.address.trim()
    if (!label || !address) {
      setAddressError('Please provide both a label and the address details.')
      return
    }
    const entry: SavedAddress = {
      id: crypto?.randomUUID?.() || String(Date.now()),
      label,
      fullAddress: address,
      instructions: addressForm.instructions?.trim() || null,
      createdAt: new Date().toISOString(),
    }
    persistAddresses([entry, ...addresses])
    setAddressFormOpen(false)
    resetAddressForm()
  }

  function removeAddress(id: string) {
    const filtered = addresses.filter(addr => addr.id !== id)
    persistAddresses(filtered)
  }

  async function handlePendingDecision(entry: any, action: 'accept' | 'reject') {
    const rawId = entry?.id || entry?.booking_id || entry?.bookingId
    const bookingId = Number(rawId)
    if (!Number.isFinite(bookingId)) return
    setRespondingBookingId(bookingId)
    setRespondingAction(action)
    setPendingError(null)
    try {
      const resp = await bookingsApi.respondToBooking(bookingId, action)
      setPendingRequests(prev => prev.filter((row: any) => {
        const key = row?.id || row?.booking_id || row?.bookingId
        return Number(key) !== bookingId
      }))
      const resolvedBooking = resp?.booking || entry
      if (resp?.booking) {
        mergeBookingsCache([resp.booking])
      }
      broadcastBookingAction(resolvedBooking, action)
    } catch (err: any) {
      const message = err?.message || `Unable to ${action} this booking right now.`
      setPendingError(message)
    } finally {
      setRespondingBookingId(null)
      setRespondingAction(null)
    }
  }

  async function handleServiceCompleted(target: any) {
    const rawId = target?.id || target?._id || target?.booking_id || target?.bookingId
    const bookingId = Number(rawId)
    if (!Number.isFinite(bookingId)) return
    let persisted: any = null
    try {
      const resp = await bookingsApi.complete(bookingId)
      persisted = resp.booking
    } catch (err) {
      console.warn('Unable to sync completion to backend, falling back to local cache', err)
    }
    persistBookings(bookings.map(entry => {
      const entryId = Number(entry?.id || entry?._id || entry?.booking_id || entry?.bookingId)
      if (entryId !== bookingId) return entry
      const paymentResolved = normalizePaymentStatus(entry)
      const nextEntry = {
        ...entry,
        serviceStatus: persisted?.service_status || 'Completed',
        status: persisted?.status || 'Completed',
        completed_at: persisted?.completed_at || new Date().toISOString(),
        paymentStatus: persisted?.payment_status || (paymentResolved.toLowerCase() === 'pending' ? 'Completed' : paymentResolved),
      }
      if (persisted?.payment_status) {
        nextEntry.paymentStatus = persisted.payment_status
      } else if (paymentResolved.toLowerCase() === 'pending' && (entry.paymentMethod === 'cod' || entry.payment_method === 'cod')) {
        nextEntry.paymentStatus = 'Completed'
      }
      return nextEntry
    }))
  }

  const getScheduledDate = (b: any) => {
    const raw = b?.scheduled_at || b?.scheduledTime || b?.appointment_at || b?.created_at || null
    if (!raw) return null
    const dt = new Date(raw)
    return Number.isNaN(dt.getTime()) ? null : dt
  }

  const normalizeServiceStatus = (b: any) => {
    const base = (b.serviceStatus || b.service_status || b.status || b.bookingStatus || 'Pending')
    if ((base || '').toLowerCase() === 'completed') return 'Completed'
    const scheduled = getScheduledDate(b)
    if (scheduled && scheduled.getTime() < Date.now() - 30 * 60 * 1000) {
      return 'Completed'
    }
    return base || 'Pending'
  }

  const normalizePaymentStatus = (b: any) => (
    b.paymentStatus || b.payment_status || ((b.paymentMethod === 'cod' || b.payment_method === 'cod') ? 'Pending' : 'Completed')
  )

  const statusBadge = (value: string) => {
    const normalized = value.toLowerCase()
    if (normalized === 'completed') return 'bg-green-100 text-green-700'
    if (normalized === 'pending') return 'bg-blue-100 text-blue-700'
    if (normalized === 'failed' || normalized === 'cancelled') return 'bg-red-100 text-red-700'
    return 'bg-gray-100 text-gray-700'
  }

  const getBookingLocationLabel = (b: any) => {
    const address = b.user_address_text || b.userAddressText || b.address || ''
    if (typeof address === 'string' && address.trim()) return address.trim()
    const lat = typeof b.user_lat === 'number' ? b.user_lat : (typeof b.userLat === 'number' ? b.userLat : null)
    const lng = typeof b.user_lng === 'number' ? b.user_lng : (typeof b.userLng === 'number' ? b.userLng : null)
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return `Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}`
    }
    return 'Not shared'
  }

  const visibleBookings = bookings.filter((b: any) => {
    if (!user) return false
    const uid = user?.id || user?.userId || user?._id || String(user?.id || '')
    const uemail = (user?.email || '').toLowerCase()
    if (helperView) {
      return (
        String(b.providerId || b.helperId || b.provider_user_id || b.provider || '').toLowerCase() === String(uid).toLowerCase()
        || String((b.provider_email || b.providerEmail || b.providerEmailAddress || '')).toLowerCase() === uemail
        || String((b.provider || b.helper_name || '')).toLowerCase() === String(user?.name || '').toLowerCase()
        || (b.helper_user_id && String(b.helper_user_id).toLowerCase() === String(uid).toLowerCase())
      )
    }
    return (
      String(b.userId || b.user_id || b.requesterId || b.requester_id || b.clientId || b.client_id || '').toLowerCase() === String(uid).toLowerCase()
      || String((b.user_email || b.userEmail || b.requester_email || '')).toLowerCase() === uemail
      || String((b.customer || '')).toLowerCase() === String(user?.name || '').toLowerCase()
    )
  })

  const bookingsTitle = helperView ? 'Bookings Received' : 'My Bookings'
  const pendingBookings = visibleBookings.filter((b: any) => normalizeServiceStatus(b).toLowerCase() !== 'completed')
  const completedBookings = visibleBookings.filter((b: any) => normalizeServiceStatus(b).toLowerCase() === 'completed')
  const filteredBookings = bookingFilter === 'pending' ? pendingBookings : completedBookings
  const pendingCount = pendingBookings.length
  const completedCount = completedBookings.length
  const upcomingCount = pendingCount

  const userBookedServices = helperView ? [] : Array.from(
    new Map(
      visibleBookings.map((b: any) => {
        const serviceLabel = b.service || b.serviceName || b.service_name || 'Service'
        const key = `${b.service_id || b.serviceId || serviceLabel}`
        return [key, serviceLabel]
      })
    ).values()
  )

  const statCards = [
    { label: helperView ? 'Jobs Completed' : 'Services Completed', value: completedCount, accent: 'from-blue-500 to-indigo-500' },
    { label: helperView ? 'Active Requests' : 'Upcoming Visits', value: upcomingCount, accent: 'from-amber-500 to-orange-500' },
    { label: 'Pending', value: pendingCount, accent: 'from-emerald-500 to-green-600' },
  ]

  const navItems: Array<{ key: SectionKey, label: string, icon: string }> = [
    { key: 'account', label: 'Account Details', icon: 'M4 6h16M4 12h16M4 18h16' },
    { key: 'bookings', label: 'My Bookings', icon: 'M5 7h14M5 12h14M5 17h14' },
    { key: 'addresses', label: 'Saved Addresses', icon: 'M3 7h18M3 12h18M3 17h18' },
  ]

  const sectionPlaceholders: Record<Exclude<SectionKey, 'account' | 'bookings'>, string> = {
    addresses: 'Save the places you frequently book services for quick access.'
  }

  const isInfoSection = activeSection === 'addresses'

  const userBookedSummary = !helperView && userBookedServices.length > 0 && (
    <div className="mb-6 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
      <p className="text-sm font-semibold text-blue-900">Services you've booked</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {userBookedServices.map(service => (
          <span key={service} className="rounded-full border border-blue-100 bg-white px-3 py-1 text-xs font-medium text-blue-700 shadow-sm">{service}</span>
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFile}
        />
        <section className="relative bg-gradient-to-br from-blue-50 via-white to-green-50 py-16 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(60rem_50rem_at_top,theme(colors.blue.100),transparent)] opacity-70" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-sky-500">Nivaro Premium</p>
                  <h1 className="mt-2 text-4xl font-bold text-gray-900">Your Profile</h1>
                  <p className="text-gray-500 mt-2">Manage your personal details, track your bookings, and stay on top of your service plan.</p>
                </div>
                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-gray-600 shadow">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Status: Active
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-gray-600 shadow">
                    {helperView ? 'Helper' : 'User'} Plan
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-8 md:flex-row">
                <aside className="space-y-6 md:w-[200px] lg:w-[220px] flex-shrink-0">
                  <div className="bg-white rounded-2xl shadow border border-gray-100 p-5">
                    <div className="mb-5 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-white flex items-center justify-center font-semibold">
                        {(user?.name || 'N')[0]}
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Signed in as</p>
                        <p className="font-semibold text-gray-900 text-sm truncate max-w-[150px]">{user?.email || 'user@example.com'}</p>
                      </div>
                    </div>
                    <nav className="space-y-1">
                      {navItems.map(item => {
                        const isActive = item.key === activeSection
                        return (
                          <button
                            key={item.key}
                            onClick={() => setActiveSection(item.key)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition text-left ${isActive ? 'bg-blue-50 border-blue-100 text-blue-700 font-semibold shadow-sm' : 'border-transparent text-gray-700 hover:bg-gray-50'}`}
                          >
                            <svg className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                            </svg>
                            {item.label}
                          </button>
                        )
                      })}
                    </nav>
                  </div>
                </aside>

                <div className="space-y-8">
                  {activeSection === 'account' && (
                    <>
                      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                        <div className="flex flex-col gap-6">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:gap-6">
                            <div className="flex items-center gap-4">
                              <button onClick={onPickPhoto} className="w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-lg">
                                {photo ? (
                                  <img src={photo} alt="profile" className="w-20 h-20 object-cover" />
                                ) : (
                                  <div className="w-20 h-20 bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">
                                    {(user?.name || user?.email || 'U').split(' ').map((s: string) => s[0]).slice(0, 2).join('').toUpperCase()}
                                  </div>
                                )}
                              </button>
                              <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                  <h2 className="text-2xl font-semibold text-gray-900">{user?.name || 'Your Name'}</h2>
                                  <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">Verified profile</span>
                                </div>
                                <p className="text-sm text-gray-500 mt-1">Joined {user?.joined || 'February 2023'}</p>
                              </div>
                            </div>
                            <div className="flex gap-3 w-full sm:w-auto">
                              <Button variant="outline" className="border-gray-200 text-xs h-8 px-3">Change Photo</Button>
                              <Button className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8 px-3">Save Changes</Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                              <label className="text-sm text-gray-600 block mb-2">Full Name</label>
                              <Input value={user?.name || ''} onChange={() => {}} placeholder="Full Name" className="bg-white border border-gray-200" />
                            </div>
                            <div>
                              <label className="text-sm text-gray-600 block mb-2">Email Address</label>
                              <Input value={user?.email || ''} onChange={() => {}} placeholder="Email" disabled className="bg-gray-50 border border-gray-200" />
                            </div>
                            <div className="md:col-span-2">
                              <label className="text-sm text-gray-600 block mb-2">Address</label>
                              <Input value={userAddress} onChange={() => {}} placeholder="Address" className="bg-white border border-gray-200" />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 mt-6">
                        {statCards.map(card => (
                          <div key={card.label} className="flex-1 min-w-[170px] max-w-[220px] rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
                            <p className="text-xs text-gray-500">{card.label}</p>
                            <div className="mt-2 flex items-center justify-between">
                              <p className="text-2xl font-semibold text-gray-900">{card.value}</p>
                              <span className={`text-[10px] font-medium text-white px-2 py-0.5 rounded-full bg-gradient-to-r ${card.accent}`}>Live</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {activeSection === 'bookings' && (
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{bookingsTitle}</h3>
                          <p className="text-sm text-gray-500">Recent activity across all your bookings.</p>
                        </div>
                        <span className="text-sm text-gray-500">
                          {bookingFilter === 'pending' ? `${pendingCount} pending` : `${completedCount} completed`}
                        </span>
                      </div>
                      <div className="inline-flex rounded-full border border-gray-200 bg-gray-50 p-1 text-sm font-medium mb-6">
                        {(['pending', 'completed'] as const).map(filter => {
                          const active = bookingFilter === filter
                          const countLabel = filter === 'pending' ? pendingCount : completedCount
                          const label = filter === 'pending' ? 'Pending Services' : 'Completed Services'
                          return (
                            <button
                              key={filter}
                              type="button"
                              onClick={() => setBookingFilter(filter)}
                              className={`px-4 py-2 rounded-full transition ${active ? 'bg-white text-blue-700 shadow' : 'text-gray-500'}`}
                            >
                              {label} ({countLabel})
                            </button>
                          )
                        })}
                      </div>
                      {userBookedSummary}
                      {helperView && (
                        <div className="mb-6 rounded-2xl border border-amber-100 bg-amber-50/60 p-5">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-sm font-semibold text-amber-900">Incoming requests</p>
                              <p className="text-xs text-amber-700">Accept or decline targeted bookings before the customer can pay.</p>
                            </div>
                            <span className="text-xs text-amber-700">{pendingLoading ? 'Refreshing...' : 'Auto-refreshing every 8s'}</span>
                          </div>
                          {pendingError && <p className="mt-2 text-xs text-red-600">{pendingError}</p>}
                          {pendingLoading && !pendingRequests.length ? (
                            <p className="mt-4 text-sm text-amber-800">Checking for new requests...</p>
                          ) : pendingRequests.length ? (
                            <div className="mt-4 space-y-3">
                              {pendingRequests.map((req: any) => {
                                const bookingId = Number(req?.id || req?.booking_id || req?.bookingId || 0)
                                const scheduled = getScheduledDate(req)
                                const createdAt = req?.created_at ? new Date(req.created_at) : null
                                const requestedTime = (scheduled || createdAt)
                                  ? (scheduled || createdAt)!.toLocaleString()
                                  : 'Flexible schedule'
                                const customerName = req.user_name || req.userName || req.customer || req.user_email || 'Client'
                                const notes = req.notes || req.special_instructions || ''
                                const amount = typeof req.amount_cents === 'number'
                                  ? `₹${Math.round(Math.max(0, req.amount_cents) / 100)}`
                                  : '₹—'
                                const isBusy = respondingBookingId === bookingId
                                const isAccepting = isBusy && respondingAction === 'accept'
                                const isRejecting = isBusy && respondingAction === 'reject'
                                return (
                                  <div key={bookingId || req?.id || Math.random()} className="rounded-2xl border border-white/60 bg-white p-4 shadow-sm">
                                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                      <div>
                                        <p className="font-semibold text-gray-900">{req.service || req.serviceName || req.service_name || 'Service request'}</p>
                                        <p className="text-xs text-gray-500">Requested by {customerName} • {requestedTime}</p>
                                        {notes && <p className="mt-1 text-xs text-gray-600">Note: {notes}</p>}
                                      </div>
                                      <div className="helper-pending-meta">
                                        <span className="text-sm font-semibold text-gray-900">{amount}</span>
                                        <div className="helper-pending-actions" role="group" aria-label="Respond to booking">
                                          <Button
                                            type="button"
                                            className="helper-pending-accept"
                                            disabled={isBusy}
                                            data-testid={`accept-booking-${bookingId}`}
                                            onClick={() => handlePendingDecision(req, 'accept')}
                                          >
                                            {isAccepting ? 'Confirming…' : 'Accept'}
                                          </Button>
                                          <Button
                                            type="button"
                                            variant="outline"
                                            className="helper-pending-decline"
                                            disabled={isBusy}
                                            data-testid={`decline-booking-${bookingId}`}
                                            onClick={() => handlePendingDecision(req, 'reject')}
                                          >
                                            {isRejecting ? 'Rejecting…' : 'Decline'}
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          ) : (
                            <p className="mt-4 text-sm text-amber-800">No pending requests needing your response.</p>
                          )}
                        </div>
                      )}
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-left">
                          <thead className="text-xs uppercase tracking-wide text-gray-500">
                            {helperView ? (
                              <tr>
                                <th className="pb-3 font-medium">Service</th>
                                <th className="pb-3 font-medium">User</th>
                                <th className="pb-3 font-medium">Phone</th>
                                <th className="pb-3 font-medium">Location</th>
                                <th className="pb-3 font-medium">Date</th>
                                <th className="pb-3 font-medium">Time</th>
                                <th className="pb-3 font-medium">Payment</th>
                                <th className="pb-3 font-medium">Actions</th>
                              </tr>
                            ) : (
                              <tr>
                                <th className="pb-3 font-medium">Service</th>
                                <th className="pb-3 font-medium">Service Charge</th>
                                <th className="pb-3 font-medium">Rating</th>
                                <th className="pb-3 font-medium">Date</th>
                                <th className="pb-3 font-medium">Time</th>
                                <th className="pb-3 font-medium">Payment</th>
                              </tr>
                            )}
                          </thead>
                          <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                            {filteredBookings.length ? (
                              filteredBookings.map((b: any) => {
                                const dateObj = getScheduledDate(b) || new Date()
                                const date = dateObj.toLocaleDateString()
                                const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                const serviceStatus = normalizeServiceStatus(b)
                                const paymentStatus = normalizePaymentStatus(b)
                                const paymentBadge = statusBadge(paymentStatus)
                                const chargeCents = typeof b.amount_cents === 'number'
                                  ? b.amount_cents
                                  : typeof b.amountCents === 'number'
                                    ? b.amountCents
                                    : typeof b.service_price_cents === 'number'
                                      ? b.service_price_cents
                                      : typeof b.servicePriceCents === 'number'
                                        ? b.servicePriceCents
                                        : null
                                const fallbackPriceText = typeof b.price === 'string' ? b.price.trim() : ''
                                const serviceCharge = typeof chargeCents === 'number'
                                  ? `₹${Math.max(0, Math.round(chargeCents / 100))}`
                                  : (fallbackPriceText || '₹—')
                                const rawRating = Number(
                                  b.service_rating ?? b.serviceRating ?? b.helper_rating ?? b.helperRating ?? b.rating ?? b.provider_rating ?? null
                                )
                                const ratingLabel = Number.isFinite(rawRating) && rawRating > 0 ? `${rawRating.toFixed(1)} ★` : '—'

                                if (helperView) {
                                  const customerName = b.user_name || b.userName || b.customer || b.requesterName || b.user || b.clientName || b.user_email || b.userEmail || 'User'
                                  const userPhone = b.user_phone || b.userPhone || 'Not shared'
                                  const userLocation = getBookingLocationLabel(b)
                                  return (
                                    <tr key={b.id || b._id || Math.random()} className="align-top">
                                      <td className="py-4 pr-6">
                                        <div className="font-medium text-gray-900">{b.service || b.serviceName || b.service_name || 'Service'}</div>
                                        <div className="text-xs text-gray-500">{serviceCharge}</div>
                                      </td>
                                      <td className="py-4 pr-6">
                                        <div className="font-medium text-gray-900">{customerName}</div>
                                        <div className="text-xs text-gray-500">{b.user_email || b.userEmail || ''}</div>
                                      </td>
                                      <td className="py-4 pr-6 text-gray-900">{userPhone}</td>
                                      <td className="py-4 pr-6 text-gray-700 whitespace-pre-line max-w-[220px]">{userLocation}</td>
                                      <td className="py-4 pr-6 text-gray-600">{date}</td>
                                      <td className="py-4 pr-6 text-gray-600">{time}</td>
                                      <td className="py-4 pr-6">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${paymentBadge}`}>
                                          {paymentStatus}
                                        </span>
                                      </td>
                                      <td className="py-4 pr-6">
                                        {serviceStatus.toLowerCase() !== 'completed' && bookingFilter === 'pending' ? (
                                          <button
                                            type="button"
                                            onClick={() => handleServiceCompleted(b)}
                                            className="text-xs text-blue-600 hover:text-blue-700"
                                          >
                                            Mark completed
                                          </button>
                                        ) : (
                                          <span className="text-xs text-gray-400">—</span>
                                        )}
                                      </td>
                                    </tr>
                                  )
                                }

                                return (
                                  <tr key={b.id || b._id || Math.random()} className="align-top">
                                    <td className="py-4 pr-6">
                                      <div className="font-medium text-gray-900">{b.service || b.serviceName || b.service_name || 'Service'}</div>
                                      <div className="text-xs text-gray-500">{b.provider || b.helper_name || ''}</div>
                                    </td>
                                    <td className="py-4 pr-6 text-gray-900">{serviceCharge}</td>
                                    <td className="py-4 pr-6 text-gray-900">{ratingLabel}</td>
                                    <td className="py-4 pr-6 text-gray-600">{date}</td>
                                    <td className="py-4 pr-6 text-gray-600">{time}</td>
                                    <td className="py-4 pr-6">
                                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${paymentBadge}`}>
                                        {paymentStatus}
                                      </span>
                                    </td>
                                  </tr>
                                )
                              })
                            ) : (
                              <tr>
                                <td colSpan={helperView ? 8 : 6} className="py-4 text-sm text-gray-500">
                                  {bookingFilter === 'pending' ? 'No pending services right now.' : 'No completed services yet.'}
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {isInfoSection && (
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                      <h3 className="text-lg font-semibold text-gray-900 capitalize">{activeSection.replace('-', ' ')}</h3>
                      <p className="text-sm text-gray-500 mt-2">{sectionPlaceholders[activeSection as Exclude<SectionKey, 'account' | 'bookings'>]}</p>

                      {addresses.length ? (
                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                          {addresses.map(addr => (
                            <div key={addr.id} className="rounded-2xl border border-gray-100 p-5 bg-gray-50">
                              <div className="flex items-center justify-between">
                                <div className="text-sm font-semibold text-gray-900">{addr.label}</div>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                  {addr.isDefault && <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">Default</span>}
                                  <button type="button" onClick={() => removeAddress(addr.id)} className="text-red-500 hover:text-red-600">Remove</button>
                                </div>
                              </div>
                              <p className="mt-2 text-sm text-gray-700 whitespace-pre-line">{addr.fullAddress}</p>
                              {addr.instructions && <p className="mt-2 text-xs text-gray-500">Note: {addr.instructions}</p>}
                              <p className="mt-3 text-[11px] uppercase tracking-wide text-gray-400">Saved {addr.createdAt ? new Date(addr.createdAt).toLocaleDateString() : 'recently'}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-6 text-sm text-gray-500">No saved addresses yet.</p>
                      )}

                      {addressFormOpen ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-blue-200 bg-blue-50/60 p-6">
                          <h4 className="text-base font-semibold text-gray-900">Save a new address</h4>
                          <p className="text-xs text-gray-500 mb-4">Give it a short label so you can find it quickly when booking.</p>
                          <form onSubmit={handleAddressSubmit} className="space-y-4">
                            <div>
                              <label className="text-xs uppercase tracking-wide text-gray-500 mb-1 block">Label</label>
                              <Input value={addressForm.label} onChange={(e) => setAddressForm(s => ({ ...s, label: e.target.value }))} placeholder="e.g. Home, Office" required />
                            </div>
                            <div>
                              <label className="text-xs uppercase tracking-wide text-gray-500 mb-1 block">Address</label>
                              <Textarea value={addressForm.address} onChange={(e) => setAddressForm(s => ({ ...s, address: e.target.value }))} placeholder="Flat 12A, Palm Residency, MG Road, Bengaluru" rows={3} required />
                            </div>
                            <div>
                              <label className="text-xs uppercase tracking-wide text-gray-500 mb-1 block">Instructions (optional)</label>
                              <Textarea value={addressForm.instructions} onChange={(e) => setAddressForm(s => ({ ...s, instructions: e.target.value }))} placeholder="Gate code, parking details, landmark, etc." rows={2} />
                            </div>
                            {addressError && <p className="text-sm text-red-600">{addressError}</p>}
                            <div className="flex flex-wrap gap-3">
                              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm">Save address</Button>
                              <Button type="button" variant="ghost" onClick={() => { setAddressFormOpen(false); resetAddressForm() }}>Cancel</Button>
                            </div>
                          </form>
                        </div>
                      ) : (
                        <div className="mt-6">
                          <Button onClick={() => { setAddressFormOpen(true); setAddressError(null) }} className="bg-blue-600 hover:bg-blue-700 text-white text-sm">Add new</Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default ProfilePage
