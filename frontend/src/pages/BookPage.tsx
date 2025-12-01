import React, { useState } from 'react'
import { Calendar, Clock } from 'lucide-react'
import { bookingsApi } from '../lib/api'

export default function BookPage() {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams('')
  const serviceId = params.get('serviceId') || ''
  const serviceName = params.get('serviceName') || ''

  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!scheduledDate || !scheduledTime) {
      setError('Please choose both date and time')
      return
    }
    const combined = new Date(`${scheduledDate}T${scheduledTime}`)
    if (Number.isNaN(combined.getTime())) {
      setError('Selected date or time is invalid')
      return
    }
    setLoading(true)
    try {
      const payload: any = {
        service_id: Number(serviceId),
        serviceName: serviceName || undefined,
        scheduleType: 'scheduled',
        scheduled_at: combined.toISOString()
      }
      const res = await bookingsApi.create(payload as any)
      const booking = res.booking || res?.booking || res

      // add to local cache so UserDashboard shows it quickly
      try {
        const items = JSON.parse(localStorage.getItem('bookings') || '[]')
        const local = {
          id: booking?.id || `B${Date.now()}`,
          service: serviceName || 'Service',
          price: booking?.price || booking?.totalCost || '—',
          status: booking?.status || booking?.bookingStatus || 'Scheduled',
          scheduled_at: booking?.scheduled_at || payload.scheduled_at,
          created_at: booking?.created_at || new Date().toISOString()
        }
        items.unshift(local)
        localStorage.setItem('bookings', JSON.stringify(items))
        window.dispatchEvent(new Event('bookingsChanged'))
      } catch (err) {
        console.warn('local cache write failed', err)
      }

      // redirect to home/profile where UserDashboard is shown
      window.location.href = '/'
    } catch (err: any) {
      console.error('booking failed', err)
      setError(err?.message || 'Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-gray-100 overflow-hidden">
      {/* Decorative blurred cards to mimic marketplace backdrop */}
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -top-10 left-6 w-60 h-36 bg-white rounded-3xl shadow-2xl rotate-6" />
        <div className="absolute top-20 right-10 w-64 h-40 bg-white rounded-3xl shadow-xl -rotate-6" />
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-72 h-44 bg-white rounded-3xl shadow-2xl rotate-3" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">
        <div className="text-center mb-10">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-500 font-semibold mb-2">Schedule for later</p>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Schedule {serviceName || 'your service'}</h1>
          <p className="text-gray-500 mt-3 max-w-xl">
            Pick a convenient date and time. We will reserve a verified helper for you and route you to payment next.
          </p>
        </div>

        <div className="w-full max-w-xl bg-white/90 backdrop-blur-lg border border-gray-100 shadow-2xl rounded-[32px] p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs text-gray-500">Service</p>
              <p className="text-lg font-semibold text-gray-900">{serviceName || 'Premium Service'}</p>
            </div>
            <span className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">Flexible slot</span>
          </div>

          <form onSubmit={submit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-600">Preferred date</label>
                <div className="relative">
                  <Calendar className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-12 py-3 text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                    required
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-600">Preferred time</label>
                <div className="relative">
                  <Clock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-12 py-3 text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                    required
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-2xl px-4 py-3">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between sm:items-center">
              <button
                type="button"
                className="w-full sm:w-auto text-gray-600 border border-gray-200 rounded-2xl px-5 py-3 hover:bg-gray-50 transition"
                onClick={() => window.history.back()}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white rounded-2xl px-6 py-3 font-semibold shadow-lg shadow-blue-200 transition"
                disabled={loading}
              >
                {loading ? 'Booking...' : 'Continue to Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
