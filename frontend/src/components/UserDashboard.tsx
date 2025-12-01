import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { Progress } from "./ui/progress"
import { Navigation, History, Star, Calendar } from "lucide-react"
import { bookingsApi } from '../lib/api'

const STATUS_KEY = (status?: string) => (status || 'booked').toLowerCase().replace(/[^a-z]/g, '')
const ONGOING_STATUS = new Set(['booked', 'searching', 'assigned', 'ontheway', 'pending'])
const SCHEDULED_STATUS = new Set(['scheduled'])
const PAST_STATUS = new Set(['completed', 'arrived', 'cancelled', 'noproviders'])

function formatPrice(value: any) {
  if (typeof value === 'string' && value.trim()) return value
  if (typeof value === 'number') return `₹${Math.round(value / 100)}`
  if (typeof value === 'object' && value?.price_cents) return `₹${Math.round(Number(value.price_cents) / 100)}`
  return '—'
}

function resolveServiceName(booking: any) {
  return booking.service || booking.service_name || booking.serviceName || 'Service'
}

function resolveProviderName(booking: any) {
  return booking.provider?.name || booking.helper_name || booking.helperName || booking.provider || 'Provider'
}

function resolveStatusLabel(booking: any) {
  return booking.status || booking.bookingStatus || 'Pending'
}

function resolveDisplayTime(booking: any) {
  if (booking.bookingTime) return booking.bookingTime
  const ts = booking.scheduled_at || booking.scheduledAt || booking.created_at
  if (!ts) return '—'
  try {
    return new Date(ts).toLocaleString()
  } catch {
    return ts
  }
}

function resolveProviderAvatar(booking: any) {
  return booking.provider?.avatar || booking.helper_avatar || booking.providerAvatar || ''
}

export function UserDashboard() {
  const [bookings, setBookings] = useState<any[]>([])

  useEffect(() => {
    function load() {
      // If user is authenticated, fetch from backend; otherwise fallback to localStorage
      const token = localStorage.getItem('auth_token')
      if (token) {
        bookingsApi.getAll().then((res) => {
          setBookings(res.bookings || [])
        }).catch(() => {
          try {
            const items = JSON.parse(localStorage.getItem('bookings') || '[]')
            setBookings(items)
          } catch {
            setBookings([])
          }
        })
        return
      }
      try {
        const items = JSON.parse(localStorage.getItem('bookings') || '[]')
        setBookings(items)
      } catch {
        setBookings([])
      }
    }
    load()
    window.addEventListener('bookingsChanged', load)
    return () => window.removeEventListener('bookingsChanged', load)
  }, [])

  const ongoingBookings = bookings.filter((booking) => ONGOING_STATUS.has(STATUS_KEY(resolveStatusLabel(booking))))
  const scheduledBookings = bookings.filter((booking) => SCHEDULED_STATUS.has(STATUS_KEY(resolveStatusLabel(booking))))
  const pastBookings = bookings.filter((booking) => PAST_STATUS.has(STATUS_KEY(resolveStatusLabel(booking))))

  return (
    <section className="container mx-auto py-8">
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold">My Bookings</h2>

        <Tabs defaultValue="ongoing">
          <TabsList>
            <TabsTrigger value="ongoing" className="flex items-center space-x-2">
              <Navigation className="w-4 h-4" />
              <span>Ongoing</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center space-x-2">
              <History className="w-4 h-4" />
              <span>History</span>
            </TabsTrigger>
            <TabsTrigger value="scheduled" className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Scheduled</span>
            </TabsTrigger>
          </TabsList>

          {/* Ongoing Bookings */}
          <TabsContent value="ongoing" className="space-y-6">
            {ongoingBookings.length > 0 ? (
              ongoingBookings.map((booking) => {
                const serviceName = resolveServiceName(booking)
                const providerName = resolveProviderName(booking)
                const statusLabel = resolveStatusLabel(booking)
                const priceLabel = formatPrice(booking.price ?? booking.price_cents)
                const timeLabel = resolveDisplayTime(booking)
                const initials = (providerName || serviceName).split(' ').map((n: string) => n[0]).join('')
                return (
                  <Card key={booking.id} className="bg-white">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">{serviceName}</CardTitle>
                          <p className="text-sm text-gray-600 mt-1">Booking ID: {booking.id}</p>
                        </div>
                        <Badge className="bg-green-100 text-green-800">{statusLabel}</Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-16 h-16">
                            <AvatarImage src={resolveProviderAvatar(booking)} alt={providerName} />
                            <AvatarFallback>{initials}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm text-gray-600">{providerName}</p>
                            <p className="text-sm text-gray-500">{booking.problem || booking.notes || ''}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="font-semibold text-blue-600">{priceLabel}</p>
                          <p className="text-sm text-gray-500">{timeLabel}</p>
                        </div>
                      </div>

                      <div>
                        <Progress value={booking.progress || 0} className="h-2 rounded-full" />
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-sm text-gray-500">ETA: {booking.eta || '—'}</p>
                          <p className="text-sm text-gray-500">Status: {statusLabel}</p>
                        </div>
                      </div>

                      <div className="flex space-x-3">
                        <Button variant="outline" size="sm">Track</Button>
                        <Button variant="outline" size="sm">Message</Button>
                        <Button variant="ghost" size="sm">Cancel</Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            ) : (
              <Card className="bg-white">
                <CardContent className="text-center py-12">
                  <Navigation className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-medium text-gray-900 mb-2">No ongoing bookings</h3>
                  <p className="text-gray-600 mb-4">Book a service to see your ongoing bookings here</p>
                  <Button>Book a Service</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* History */}
          <TabsContent value="history" className="space-y-4">
            {pastBookings.length > 0 ? pastBookings.map((booking) => {
              const serviceName = resolveServiceName(booking)
              const providerName = resolveProviderName(booking)
              const statusLabel = resolveStatusLabel(booking)
              const priceLabel = formatPrice(booking.price ?? booking.price_cents)
              const completionSource = booking.completedDate || booking.completed_at || booking.updated_at || booking.created_at
              const completionLabel = completionSource ? new Date(completionSource).toLocaleString() : '—'
              const initials = (providerName || serviceName).split(' ').map((n: string) => n[0]).join('')
              return (
                <Card key={booking.id} className="bg-white">
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={resolveProviderAvatar(booking)} alt={providerName} />
                          <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium">{serviceName}</h4>
                            <Badge variant="outline" className="text-green-600 border-green-200">{statusLabel}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">{providerName}</p>
                          <p className="text-sm text-gray-500">{booking.problem || booking.notes || ''}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{priceLabel}</p>
                        <p className="text-sm text-gray-500 mb-2">{completionLabel}</p>
                        <div className="flex items-center justify-end">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < (booking.userRating || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-3 mt-4">
                      <Button variant="outline" size="sm">Rebook</Button>
                      <Button variant="outline" size="sm">Review</Button>
                      <Button variant="outline" size="sm">Report Issue</Button>
                    </div>
                  </CardContent>
                </Card>
              )
            }) : (
              <div className="text-sm text-gray-600">No past bookings</div>
            )}
          </TabsContent>

          {/* Scheduled */}
          <TabsContent value="scheduled">
            {scheduledBookings.length > 0 ? scheduledBookings.map((booking) => {
              const serviceName = resolveServiceName(booking)
              const priceLabel = formatPrice(booking.price ?? booking.price_cents)
              const scheduledLabel = booking.scheduled_at ? new Date(booking.scheduled_at).toLocaleString() : resolveDisplayTime(booking)
              return (
                <Card key={booking.id} className="bg-white">
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{serviceName}</h4>
                        <p className="text-sm text-gray-600">Scheduled for: {scheduledLabel}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{priceLabel}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            }) : (
              <Card className="bg-white">
                <CardContent className="text-center py-12">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-medium text-gray-900 mb-2">No scheduled bookings</h3>
                  <p className="text-gray-600 mb-4">Schedule future services to see them here</p>
                  <Button>Schedule a Service</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}