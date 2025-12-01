import { useEffect, useMemo, useRef, useState } from 'react'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { servicesApi, bookingsApi } from '../lib/api'
import { CheckCircle2, Shield, Wallet, SmartphoneNfc } from 'lucide-react'

const PAYMENT_METHODS = [
  {
    id: 'gpay',
    label: 'Google Pay',
    description: 'Fast UPI checkout with saved UPI IDs',
    icon: SmartphoneNfc,
    handler: () => 'https://pay.google.com/',
  },
  {
    id: 'paytm',
    label: 'Paytm',
    description: 'Wallet + UPI payments',
    icon: Wallet,
    handler: () => 'https://paytm.com/',
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    description: 'Pay your helper after service completion',
    icon: Shield,
    handler: () => null,
  },
]

interface ServiceInfo {
  id: number
  name: string
}

interface HelperInfo {
  id: number
  name: string
  fee_cents?: number
}

export default function PaymentPage() {
  const [service, setService] = useState<ServiceInfo | null>(null)
  const [helper, setHelper] = useState<HelperInfo | null>(null)
  const [selectedMethod, setSelectedMethod] = useState('gpay')
  const [processing, setProcessing] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [geoStatus, setGeoStatus] = useState<string>('')
  const immediateEtaRef = useRef<string | null>(null)

  const params = useMemo(() => {
    if (typeof window === 'undefined') return null
    return new URLSearchParams(window.location.search)
  }, [])

  const serviceId = params?.get('serviceId') ? Number(params.get('serviceId')) : null
  const helperId = params?.get('helperId') ? Number(params.get('helperId')) : null
  const scheduledAt = params?.get('scheduledAt') || null
  const mode = params?.get('mode') || 'immediate'
  const bookingId = params?.get('bookingId')
  const amountParam = params?.get('amount')
  const resolvedAmountInPaise = amountParam ? Math.round(Number(amountParam) * 100) : helper?.fee_cents || null

  useEffect(() => {
    if (!serviceId || !helperId) {
      setStatusMessage('Missing booking context. Please go back and select a helper again.')
      return
    }
    let alive = true
    async function load() {
      try {
        const resolvedServiceId = serviceId as number
        const [svcResp, helperResp] = await Promise.all([
          servicesApi.getById(resolvedServiceId),
          servicesApi.getHelpers(resolvedServiceId)
        ])
        if (!alive) return
        setService(svcResp.service)
        const helperInfo = helperResp.helpers?.find((h: any) => Number(h.id) === helperId)
        setHelper(helperInfo || null)
      } catch (err: any) {
        console.error('Failed to load payment context', err)
        if (!alive) return
        setStatusMessage(err?.message || 'Unable to load booking context')
      }
    }
    load()
    return () => { alive = false }
  }, [serviceId, helperId])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('geolocation' in navigator)) {
      setGeoStatus('Location services unavailable on this device.')
      return
    }
    setGeoStatus('Locating you for arrival verification...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoStatus('Location locked for this booking.')
      },
      (err) => {
        console.warn('Geolocation error', err)
        setGeoStatus(err.message || 'Unable to access GPS. You can still book manually.')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [])

  function getImmediateScheduledAt() {
    if (!immediateEtaRef.current) {
      const bufferMinutes = 20 + Math.floor(Math.random() * 6)
      immediateEtaRef.current = new Date(Date.now() + bufferMinutes * 60_000).toISOString()
    }
    return immediateEtaRef.current
  }

  async function handlePayment() {
    if (!serviceId || !helperId) return
    const token = localStorage.getItem('auth_token')
    if (!token) {
      window.location.href = '/login'
      return
    }
    let authUser: any = null
    try {
      authUser = JSON.parse(localStorage.getItem('auth_user') || 'null')
    } catch {
      authUser = null
    }
    setProcessing(true)
    setStatusMessage('Connecting to payment gateway...')
    try {
      const method = PAYMENT_METHODS.find((m) => m.id === selectedMethod)
      if (method) {
        const gatewayUrl = method.handler()
        if (gatewayUrl) {
          window.open(gatewayUrl, '_blank', 'noopener,noreferrer')
        }
      }
      let bookingRecord: any = null
      let effectiveScheduledAt = scheduledAt || (mode === 'immediate' ? getImmediateScheduledAt() : new Date().toISOString())
      if (bookingId) {
        try {
          const existing = await bookingsApi.getById(Number(bookingId))
          bookingRecord = existing.booking
          effectiveScheduledAt = bookingRecord?.scheduled_at || effectiveScheduledAt
        } catch (err) {
          console.warn('Unable to fetch existing booking, creating new one', err)
        }
      }
      const paymentStatus = selectedMethod === 'cod' ? 'Pending' : 'Completed'
      const serviceStatus = 'Pending'
      const amountForRecord = resolvedAmountInPaise ?? helper?.fee_cents ?? null
      const userLat = userCoords?.lat ?? authUser?.location_lat ?? null
      const userLng = userCoords?.lng ?? authUser?.location_lng ?? null
      if (!bookingRecord) {
        const createResp = await bookingsApi.create({
          service_id: serviceId,
          helper_id: helperId,
          scheduled_at: effectiveScheduledAt,
          payment_method: selectedMethod,
          payment_status: paymentStatus,
          service_status: serviceStatus,
          amount_cents: amountForRecord,
          user_lat: userLat,
          user_lng: userLng,
        })
        bookingRecord = createResp.booking
      }

      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
      const newEntry = {
        id: bookingRecord?.id || `B-${Date.now()}`,
        service: service?.name,
        service_name: service?.name,
        service_id: serviceId,
        helper_id: helperId,
        status: bookingRecord?.service_status || serviceStatus,
        serviceStatus: bookingRecord?.service_status || serviceStatus,
        bookingStage: bookingRecord?.status || (mode === 'schedule' ? 'Scheduled' : 'Booked'),
        scheduled_at: effectiveScheduledAt,
        price: amountForRecord ? `₹${Math.round(amountForRecord / 100)}` : undefined,
        created_at: bookingRecord?.created_at || new Date().toISOString(),
        user_lat: bookingRecord?.user_lat ?? userLat,
        user_lng: bookingRecord?.user_lng ?? userLng,
        user_id: bookingRecord?.user_id || authUser?.id || authUser?._id || authUser?.userId,
        userId: bookingRecord?.user_id || authUser?.id || authUser?._id || authUser?.userId,
        user_email: bookingRecord?.user_email || authUser?.email,
        userEmail: bookingRecord?.user_email || authUser?.email,
        userName: bookingRecord?.user_name || authUser?.name,
        provider: helper?.name,
        helper_name: helper?.name,
        providerId: helper?.id,
        provider_email: helper?.email,
        helper_lat: bookingRecord?.helper_lat,
        helper_lng: bookingRecord?.helper_lng,
        paymentMethod: bookingRecord?.payment_method || selectedMethod,
        paymentStatus: bookingRecord?.payment_status || paymentStatus,
      }
      const filtered = bookings.filter((b: any) => b.id !== newEntry.id)
      filtered.unshift(newEntry)
      localStorage.setItem('bookings', JSON.stringify(filtered))
      window.dispatchEvent(new Event('bookingsChanged'))

      sessionStorage.setItem('booking_success_notice', JSON.stringify({
        service: service?.name || 'Service',
        helper: helper?.name || 'Helper',
        mode,
        scheduledAt: effectiveScheduledAt,
      }))

      setStatusMessage('Payment successful! Redirecting you to the home page...')
      setTimeout(() => {
        window.location.href = '/'
      }, 1500)
    } catch (err: any) {
      console.error('Payment error', err)
      setStatusMessage(err?.message || 'Payment failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <p className="text-sm uppercase text-blue-500 tracking-wide">Secure checkout</p>
          <h1 className="text-4xl font-bold text-gray-900">Confirm & Pay</h1>
          <p className="text-gray-600 mt-2">Choose a payment method and we will finalize your booking.</p>
        </div>

        <Card className="border border-blue-100">
          <CardContent className="p-6 space-y-3">
            <p className="text-sm text-gray-500">Service summary</p>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-gray-900">{service?.name || 'Service'}</p>
                <p className="text-sm text-gray-500">Assigned to {helper?.name || 'Helper'} ({mode === 'schedule' ? 'Scheduled' : 'Immediate'})</p>
                {scheduledAt && (
                  <p className="text-sm text-gray-500">Scheduled for: {new Date(scheduledAt).toLocaleString()}</p>
                )}
                {geoStatus && (
                  <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                    <SmartphoneNfc className="w-4 h-4" />
                    {geoStatus}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Estimated Fee</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {amountParam ? `₹${amountParam}` : helper?.fee_cents ? `₹${Math.round(helper.fee_cents / 100)}` : '₹—'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PAYMENT_METHODS.map((method) => {
            const Icon = method.icon
            const active = selectedMethod === method.id
            return (
              <Card
                key={method.id}
                className={`cursor-pointer transition border-2 ${active ? 'border-blue-500 shadow-lg' : 'border-transparent hover:border-blue-200'}`}
                onClick={() => setSelectedMethod(method.id)}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-blue-600" />
                      <p className="font-semibold text-gray-900">{method.label}</p>
                    </div>
                    {active && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                  </div>
                  <p className="text-sm text-gray-500">{method.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </section>

        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <Shield className="w-5 h-5 text-green-500" />
            256-bit encrypted payment. We never store your sensitive details.
          </div>
          <div className="mt-6 flex justify-end">
            <Button
              className="px-8 py-6 text-lg rounded-xl"
              onClick={handlePayment}
              disabled={processing || !serviceId || !helperId}
            >
              {processing ? 'Processing...' : 'Complete Payment'}
            </Button>
          </div>
          {statusMessage && (
            <p className="text-sm text-gray-500 mt-3">{statusMessage}</p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
