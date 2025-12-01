import { useEffect, useMemo, useState } from 'react'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { servicesApi, bookingsApi } from '../lib/api'
import { Star, Users } from 'lucide-react'
import { ServiceBookingCard, HelperProfile } from '../components/ServiceBookingCard'

interface ServiceDetail {
  id: number
  name: string
  description: string
  gradient?: string
  image_url?: string
  price_cents?: number | null
  base_price_cents?: number | null
  avg_rating?: number | null
  provider_count?: number | null
}

function formatRupeesFromCents(value?: number | null) {
  if (typeof value !== 'number' || Number.isNaN(value)) return null
  return `₹${Math.max(0, Math.round(value / 100))}`
}

function getImmediateEtaIso() {
  const bufferMinutes = 20 + Math.floor(Math.random() * 6) // 20-25 minutes window
  return new Date(Date.now() + bufferMinutes * 60_000).toISOString()
}

export default function ServiceDetailPage() {
  const [service, setService] = useState<ServiceDetail | null>(null)
  const [helpers, setHelpers] = useState<HelperProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [bookingStatus, setBookingStatus] = useState<string | null>(null)
  const [bookingBusy, setBookingBusy] = useState(false)

  const { initialServiceId, serviceNameParam } = useMemo(() => {
    if (typeof window === 'undefined') {
      return { initialServiceId: null, serviceNameParam: null }
    }
    const path = window.location.pathname
    const match = path.match(/\/services\/(\d+)/)
    const params = new URLSearchParams(window.location.search)
    const idFromQuery = params.get('serviceId')
    const serviceName = params.get('serviceName')
    return {
      initialServiceId: match ? Number(match[1]) : idFromQuery ? Number(idFromQuery) : null,
      serviceNameParam: serviceName ? serviceName.toLowerCase() : null
    }
  }, [])
  const [resolvedServiceId, setResolvedServiceId] = useState<number | null>(initialServiceId)

  useEffect(() => {
    if (resolvedServiceId) return
    if (!serviceNameParam) {
      if (!initialServiceId) {
        setError('Missing service identifier')
        setLoading(false)
      }
      return
    }
    let active = true
    async function resolveByName() {
      try {
        const resp = await servicesApi.getAll()
        if (!active) return
        const match = resp.services?.find((svc) => (svc.name || '').toLowerCase() === serviceNameParam)
        if (match?.id) {
          setResolvedServiceId(match.id)
        } else if (initialServiceId) {
          setResolvedServiceId(initialServiceId)
        } else {
          setError('Service not found')
          setLoading(false)
        }
      } catch (err) {
        console.error('Unable to resolve service by name', err)
        if (initialServiceId) {
          setResolvedServiceId(initialServiceId)
        } else {
          setError('Unable to resolve service')
          setLoading(false)
        }
      }
    }
    resolveByName()
    return () => { active = false }
  }, [resolvedServiceId, serviceNameParam, initialServiceId])

  useEffect(() => {
    if (!resolvedServiceId) return
    let alive = true
    setLoading(true)
    async function load() {
      try {
        const serviceRecord = await (async () => {
          try {
            const resp = await servicesApi.getById(resolvedServiceId)
            return resp.service
          } catch (primaryError) {
            console.warn('Primary service lookup failed, attempting catalog fallback', primaryError)
            try {
              const catalog = await servicesApi.getAll()
              const fallback = catalog.services?.find((svc) => {
                if (svc.id === resolvedServiceId) return true
                if (serviceNameParam) return (svc.name || '').toLowerCase() === serviceNameParam
                return false
              })
              if (fallback) return fallback
            } catch (fallbackErr) {
              console.warn('Service catalog fallback lookup failed', fallbackErr)
            }
            throw primaryError
          }
        })()

        let helpersList: HelperProfile[] = []
        try {
          const helpersResp = await servicesApi.getHelpers(resolvedServiceId)
          helpersList = helpersResp.helpers || []
        } catch (helperError) {
          console.warn('Helper list fetch failed, using empty fallback', helperError)
        }

        if (!alive) return
        setService(serviceRecord)
        setHelpers(helpersList)
        setError(null)
      } catch (err: any) {
        console.error('Failed to load service detail', err)
        if (!alive) return
        setError(err?.message || 'Unable to load service')
      } finally {
        if (alive) setLoading(false)
      }
    }
    load()
    return () => { alive = false }
  }, [resolvedServiceId, serviceNameParam])

  function getAuthUser() {
    try {
      return JSON.parse(localStorage.getItem('auth_user') || 'null')
    } catch {
      return null
    }
  }

  async function startBookingFlow(helper: HelperProfile, mode: 'immediate' | 'scheduled', scheduledDateTime?: string) {
    if (!resolvedServiceId) return
    const token = localStorage.getItem('auth_token')
    if (!token) {
      window.location.href = '/login'
      return
    }
    const scheduledAt = mode === 'scheduled' && scheduledDateTime ? scheduledDateTime : getImmediateEtaIso()
    const bookingAmountCents = helper.fee_cents ?? service?.price_cents ?? service?.base_price_cents ?? null
    setBookingBusy(true)
    setBookingStatus(mode === 'scheduled' ? 'Scheduling your helper…' : 'Confirming your booking…')
    try {
      const resp = await bookingsApi.create({
        service_id: resolvedServiceId,
        helper_id: helper.id,
        scheduled_at: scheduledAt,
        amount_cents: bookingAmountCents,
      })
      const booking = resp.booking
      const authUser = getAuthUser()
      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
      const priceLabel = bookingAmountCents
        ? formatRupeesFromCents(bookingAmountCents)
        : helper.fee_cents
          ? formatRupeesFromCents(helper.fee_cents)
          : null
      const entry = {
        id: booking?.id || `B-${Date.now()}`,
        service: service?.name,
        service_id: resolvedServiceId,
        helper_id: helper.id,
        helper_name: helper.name,
        status: booking?.status || (mode === 'scheduled' ? 'Scheduled' : 'Booked'),
        scheduled_at: scheduledAt,
        price: priceLabel || undefined,
        amount_cents: bookingAmountCents ?? undefined,
        created_at: booking?.created_at || new Date().toISOString(),
        user_id: booking?.user_id || authUser?.id || authUser?._id || authUser?.userId,
        userEmail: booking?.user_email || authUser?.email,
        userName: booking?.user_name || authUser?.name,
      }
      const filtered = bookings.filter((b: any) => b.id !== entry.id)
      filtered.unshift(entry)
      localStorage.setItem('bookings', JSON.stringify(filtered))
      window.dispatchEvent(new Event('bookingsChanged'))

      const params = new URLSearchParams({
        serviceId: String(resolvedServiceId),
        helperId: String(helper.id),
        mode,
        scheduledAt,
      })
      if (booking?.id) params.set('bookingId', String(booking.id))
      if (bookingAmountCents) {
        params.set('amount', String(Math.round(bookingAmountCents / 100)))
      } else if (helper.fee_cents) {
        params.set('amount', String(Math.round(helper.fee_cents / 100)))
      }
      params.set('scheduledAt', scheduledAt)
      window.location.href = `/payment?${params.toString()}`
    } catch (err: any) {
      console.error('Booking flow failed', err)
      setBookingStatus(err?.message || 'Booking failed. Please try again.')
    } finally {
      setBookingBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-gray-500">Loading service…</p>
      </div>
    )
  }

  if (error || !service) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">{error || 'Service not found'}</p>
        </main>
        <Footer />
      </div>
    )
  }

  const serviceRatingLabel = service?.avg_rating ? service.avg_rating.toFixed(1) : '4.8'
  const providerCountLabel = typeof service?.provider_count === 'number' ? service.provider_count : helpers.length

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-blue-50 to-white">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <p className="text-sm uppercase text-blue-500 tracking-wide">Service Category</p>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{service.name}</h1>
              <p className="text-lg text-gray-600 max-w-2xl">{service.description}</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-xl font-semibold">{serviceRatingLabel}</p>
                  <p className="text-sm text-gray-500">Average rating</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-xl font-semibold">{providerCountLabel}</p>
                  <p className="text-sm text-gray-500">Verified helpers</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {helpers.map((helper) => (
            <div key={helper.id}>
              <ServiceBookingCard
                helper={helper}
                serviceName={service.name}
                onStartBooking={startBookingFlow}
              />
            </div>
          ))}

          {!helpers.length && (
            <div className="col-span-2 text-center py-12 bg-white rounded-3xl border border-dashed border-gray-200">
              <p className="text-lg text-gray-600">No helpers listed yet. Please check back soon.</p>
            </div>
          )}
        </div>

        {bookingStatus && (
          <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 px-6 py-4 text-sm text-blue-700">
            {bookingBusy ? (
              <span>{bookingStatus}</span>
            ) : (
              <span>{bookingStatus}</span>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
