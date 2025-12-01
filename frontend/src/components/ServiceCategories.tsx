import { Card, CardContent } from "./ui/card"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible"
import { Zap, Wrench, Hammer, Flame, Wind, Settings, Leaf, Bug, ChevronDown, Star, Clock, Shield, CheckCircle, Phone, CalendarDays } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { ImageWithFallback } from "./figma/ImageWithFallback"
import { useState, useEffect } from "react"
import { bookingsApi, servicesApi } from '../lib/api'

function getStoredAuthUser() {
  if (typeof window === 'undefined') return null
  try {
    return JSON.parse(localStorage.getItem('auth_user') || 'null')
  } catch {
    return null
  }
}

type FaqItem = { q: string; a: string }
type ServiceDetails = {
  services: string[]
  pricing: string
  guarantee: string
  faq: FaqItem[]
}

type ServiceCard = {
  id: number
  name: string
  price: string
  description: string
  icon: LucideIcon
  gradient: string
  bgColor: string
  iconColor: string
  image: string
  available: boolean
  rating: number
  providers: number
  details: ServiceDetails
}

const DEFAULT_DETAILS: ServiceDetails = {
  services: ["On-demand assistance"],
  pricing: "Transparent pricing with on-site quote",
  guarantee: "Service quality guaranteed",
  faq: [
    { q: "How fast is the service?", a: "Most requests are fulfilled within an hour." },
    { q: "Are providers verified?", a: "Yes, all helpers pass background checks." }
  ]
}

const ICON_MAP: Record<string, LucideIcon> = {
  electrician: Zap,
  zap: Zap,
  plumber: Wrench,
  wrench: Wrench,
  carpenter: Hammer,
  hammer: Hammer,
  gas: Flame,
  flame: Flame,
  ac: Wind,
  wind: Wind,
  appliance: Settings,
  settings: Settings,
  pest: Bug,
  bug: Bug,
  gardening: Leaf,
  leaf: Leaf,
  default: Shield,
}

const staticServices: ServiceCard[] = [
  {
    id: 1,
    name: "Electrician",
    price: "₹150",
    description: "Wiring, switches, electrical repairs",
    icon: Zap,
    gradient: "from-yellow-400 to-orange-500",
    bgColor: "bg-yellow-50",
    iconColor: "text-yellow-600",
    image: "https://images.unsplash.com/photo-1583954964358-1bd7215b6f7a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJpY2lhbiUyMHRvb2xzJTIwd29ya3xlbnwxfHx8fDE3NTY2ODIyNzZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    available: true,
    rating: 4.8,
    providers: 45,
    details: {
      services: ["Switch & Socket Installation", "Wiring Repairs", "Fan Installation", "Light Fitting"],
      pricing: "₹150 visit charge + parts at market rate",
      guarantee: "30-day service guarantee",
      faq: [
        { q: "How quickly can you come?", a: "Within 30 minutes for emergencies" },
        { q: "Do you provide materials?", a: "Yes, at transparent market rates" }
      ]
    }
  },
  {
    id: 2,
    name: "Plumber",
    price: "₹150",
    description: "Pipes, taps, drainage issues",
    icon: Wrench,
    gradient: "from-blue-400 to-cyan-500",
    bgColor: "bg-blue-50",
    iconColor: "text-blue-600",
    image: "https://images.unsplash.com/photo-1599463698367-11cb72775b67?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbHVtYmVyJTIwcmVwYWlyJTIwd29ya3xlbnwxfHx8fDE3NTY3MDY4NTB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    available: true,
    rating: 4.7,
    providers: 38,
    details: {
      services: ["Tap Repairs", "Pipe Leakage", "Drainage Cleaning", "Toilet Fixes"],
      pricing: "₹150 visit charge + materials",
      guarantee: "15-day service guarantee",
      faq: [
        { q: "Emergency plumbing?", a: "24/7 emergency services available" },
        { q: "Water supply shutdown?", a: "We handle with minimal disruption" }
      ]
    }
  },
  {
    id: 3,
    name: "Carpenter",
    price: "₹200",
    description: "Furniture, doors, wooden repairs",
    icon: Hammer,
    gradient: "from-amber-400 to-orange-600",
    bgColor: "bg-amber-50",
    iconColor: "text-amber-700",
    image: "https://images.unsplash.com/photo-1618373012585-ae012fc350e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXJwZW50ZXIlMjB0b29scyUyMHdvcmt8ZW58MXx8fHwxNzU2NzU2NDgyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    available: true,
    rating: 4.9,
    providers: 32,
    details: {
      services: ["Furniture Assembly", "Door Repairs", "Cabinet Installation", "Wood Polishing"],
      pricing: "₹200 visit charge + material cost",
      guarantee: "60-day service guarantee",
      faq: [
        { q: "Custom furniture?", a: "Yes, we handle bespoke carpentry work" },
        { q: "Wood types available?", a: "All major wood types in stock" }
      ]
    }
  },
  {
    id: 4,
    name: "Gas Stove Repair",
    price: "₹200",
    description: "Gas connections, burner issues",
    icon: Flame,
    gradient: "from-red-400 to-pink-500",
    bgColor: "bg-red-50",
    iconColor: "text-red-600",
    image: "https://images.unsplash.com/photo-1585406666850-82f7532fdae3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob21lJTIwcmVwYWlyJTIwcHJvZmVzc2lvbmFsJTIwdG9vbHN8ZW58MXx8fHwxNzU2NzU3MTM3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    available: true,
    rating: 4.6,
    providers: 28,
    details: {
      services: ["Burner Cleaning", "Gas Line Check", "Ignition Repair", "Safety Inspection"],
      pricing: "₹200 flat rate (parts extra)",
      guarantee: "45-day service guarantee",
      faq: [
        { q: "Safety certified?", a: "All technicians are gas-safety certified" },
        { q: "Emergency repairs?", a: "Same-day service for gas emergencies" }
      ]
    }
  },
  {
    id: 5,
    name: "AC/RO Service",
    price: "₹300",
    description: "AC cleaning, RO maintenance",
    icon: Wind,
    gradient: "from-cyan-400 to-blue-600",
    bgColor: "bg-cyan-50",
    iconColor: "text-cyan-600",
    image: "https://images.unsplash.com/photo-1631545839033-7c72ac2d3c3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXIlMjBjb25kaXRpb25lciUyMHNlcnZpY2UlMjByZXBhaXJ8ZW58MXx8fHwxNzU2NzU3MTQxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    available: true,
    rating: 4.5,
    providers: 25,
    details: {
      services: ["AC Deep Cleaning", "RO Filter Change", "Gas Refilling", "Cooling Check"],
      pricing: "₹300 base service + consumables",
      guarantee: "90-day service guarantee",
      faq: [
        { q: "Seasonal maintenance?", a: "Monthly AMC plans available" },
        { q: "Brand coverage?", a: "All major AC & RO brands supported" }
      ]
    }
  },
  {
    id: 6,
    name: "Appliance Repair",
    price: "₹250",
    description: "Washing machine, microwave, TV",
    icon: Settings,
    gradient: "from-purple-400 to-indigo-600",
    bgColor: "bg-purple-50",
    iconColor: "text-purple-600",
    image: "https://images.unsplash.com/photo-1753964724380-2c5ae02512a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcHBsaWFuY2UlMjByZXBhaXIlMjB0ZWNobmljaWFufGVufDF8fHx8MTc1NjY3NDIyNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    available: true,
    rating: 4.4,
    providers: 22,
    details: {
      services: ["Washing Machine Repair", "Microwave Service", "TV Installation", "Refrigerator Fix"],
      pricing: "₹250 diagnostic + repair cost",
      guarantee: "45-day parts & service warranty",
      faq: [
        { q: "Home visit charge?", a: "Free if repair is done" },
        { q: "Genuine parts?", a: "Only original manufacturer parts used" }
      ]
    }
  },
  {
    id: 7,
    name: "Pest Control",
    price: "₹400",
    description: "Cockroaches, ants, termites cleaning",
    icon: Bug,
    gradient: "from-green-400 to-emerald-600",
    bgColor: "bg-green-50",
    iconColor: "text-green-600",
    image: "https://images.unsplash.com/photo-1584646098378-0874589d76b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXN0JTIwY29udHJvbCUyMHNlcnZpY2UlMjBzcHJheXxlbnwxfHx8fDE3NTY3NTcxNDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    available: true,
    rating: 4.3,
    providers: 18,
    details: {
      services: ["General Pest Control", "Termite Treatment", "Cockroach Control", "Ant Treatment"],
      pricing: "₹400 per room (min 2 rooms)",
      guarantee: "6-month pest-free guarantee",
      faq: [
        { q: "Safe for pets?", a: "Eco-friendly, pet-safe treatments only" },
        { q: "Follow-up service?", a: "Free follow-up within 30 days" }
      ]
    }
  },
  {
    id: 8,
    name: "Gardening",
    price: "₹300",
    description: "Plant care, landscaping, maintenance",
    icon: Leaf,
    gradient: "from-lime-400 to-green-600",
    bgColor: "bg-lime-50",
    iconColor: "text-lime-600",
    image: "https://images.unsplash.com/photo-1747659629851-a92bd71149f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYXJkZW5pbmclMjBsYW5kc2NhcGluZyUyMHByb2Zlc3Npb25hbHxlbnwxfHx8fDE3NTY3NTcxNDF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    available: true,
    rating: 4.7,
    providers: 15,
    details: {
      services: ["Plant Maintenance", "Lawn Care", "Garden Design", "Organic Fertilizing"],
      pricing: "₹300 per visit + plants/materials",
      guarantee: "30-day plant health guarantee",
      faq: [
        { q: "Seasonal care?", a: "Year-round garden maintenance available" },
        { q: "Plant suggestions?", a: "Climate-specific plant recommendations" }
      ]
    }
  }
]

const staticDetailsByName = staticServices.reduce<Record<string, ServiceDetails>>((acc, svc) => {
  acc[svc.name.toLowerCase()] = svc.details
  return acc
}, {})

function formatPriceFromCents(priceCents?: number | null) {
  if (!priceCents) return "₹150"
  return `₹${Math.round(priceCents / 100)}`
}

function formatRating(value?: number | null) {
  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric)) return '4.8'
  return numeric.toFixed(1)
}

function resolveIcon(name?: string, fallback?: LucideIcon): LucideIcon {
  if (!name) return fallback || ICON_MAP.default
  const key = name.toLowerCase()
  return ICON_MAP[key as keyof typeof ICON_MAP] || fallback || ICON_MAP.default
}

function normalizeService(apiService: any): ServiceCard {
  const fallback = staticServices.find((svc) => svc.id === apiService.id) || staticServices.find((svc) => svc.name.toLowerCase() === (apiService.name || '').toLowerCase())
  const priceCents = apiService.base_price_cents ?? apiService.price_cents ?? null
  const providerCount = typeof apiService.provider_count === 'number' ? apiService.provider_count : fallback?.providers ?? 0
  const rating = typeof apiService.avg_rating === 'number' ? apiService.avg_rating : fallback?.rating ?? 4.5
  const details = staticDetailsByName[(apiService.name || '').toLowerCase()] || fallback?.details || DEFAULT_DETAILS
  return {
    id: apiService.id ?? fallback?.id ?? Date.now(),
    name: apiService.name || fallback?.name || 'Home Service',
    price: formatPriceFromCents(priceCents) || fallback?.price || '₹150',
    description: apiService.description || fallback?.description || 'Trusted professional service',
    icon: resolveIcon(apiService.icon, fallback?.icon),
    gradient: apiService.gradient || fallback?.gradient || 'from-blue-500 to-blue-700',
    bgColor: apiService.bg_color || fallback?.bgColor || 'bg-blue-50',
    iconColor: apiService.icon_color || fallback?.iconColor || 'text-blue-600',
    image: apiService.image_url || fallback?.image || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&w=1080&q=80',
    available: providerCount > 0,
    rating,
    providers: providerCount,
    details
  }
}

export function ServiceCategories() {
  const [expandedCard, setExpandedCard] = useState<number | null>(null)
  const [selectedService, setSelectedService] = useState<any | null>(null)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [scheduling, setScheduling] = useState(false)
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleTime, setScheduleTime] = useState('')
  const [scheduleError, setScheduleError] = useState<string | null>(null)
  const [trackingBookingId, setTrackingBookingId] = useState<number | null>(null)
  const [trackingBooking, setTrackingBooking] = useState<any | null>(null)
  const [serviceCards, setServiceCards] = useState<ServiceCard[]>(staticServices)

  useEffect(() => {
    // ensure bookings key exists
    const b = localStorage.getItem('bookings')
    if (!b) localStorage.setItem('bookings', JSON.stringify([]))
  }, [])

  useEffect(() => {
    let alive = true
    async function loadServices() {
      try {
        const resp = await servicesApi.getAll()
        if (!alive || !resp.services?.length) return
        const normalized = resp.services.map((service) => normalizeService(service))
        setServiceCards(normalized)
      } catch (err) {
        console.warn('Falling back to static services list', err)
      }
    }
    loadServices()
    return () => { alive = false }
  }, [])

  // Poll booking status when trackingBookingId is set
  useEffect(() => {
    if (!trackingBookingId) return;
    let mounted = true;
    let timer: any = null;
    async function poll() {
      try {
        const resp = await bookingsApi.getById(trackingBookingId)
        if (!mounted) return;
        setTrackingBooking(resp.booking)
        // stop polling when arrived or cancelled or no providers
        if (['Arrived', 'cancelled', 'NoProviders'].includes(resp.booking.status)) {
          return;
        }
      } catch (e) {
        // ignore transient errors
      }
      timer = setTimeout(poll, 2500);
    }
    poll();
    return () => { mounted = false; if (timer) clearTimeout(timer); }
  }, [trackingBookingId])

  const closeBookingModal = () => {
    setShowBookingModal(false)
    setScheduling(false)
    setScheduleDate('')
    setScheduleTime('')
    setScheduleError(null)
  }

  return (
    <section id="services" className="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-medium text-sm mb-6">
            <Shield className="w-4 h-4 mr-2" />
            Premium Home Services
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Choose Your <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">Service</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Expert professionals, transparent pricing, and guaranteed satisfaction. All services come with our premium quality promise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {serviceCards.map((service) => {
            const IconComponent = service.icon
            const isExpanded = expandedCard === service.id
            
            return (
              <Card 
                key={service.id} 
                className={`group cursor-pointer border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 ${
                  isExpanded ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
                onClick={() => setExpandedCard(isExpanded ? null : service.id)}
              >
                <CardContent className="p-0 overflow-hidden rounded-2xl">
                  {/* Premium Service Card */}
                  <div className="relative">
                    {/* Gradient Background */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
                    
                    {/* Header Section */}
                    <div className="relative p-6 pb-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`w-16 h-16 ${service.bgColor} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                          <IconComponent className={`w-8 h-8 ${service.iconColor}`} />
                        </div>
                        <div className="text-right">
                          {service.available ? (
                            <Badge className="bg-green-500/10 text-green-700 border-green-200 hover:bg-green-500/20">
                              <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                              Available
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Coming Soon</Badge>
                          )}
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-gray-900 mb-2">{service.name}</h3>
                      <p className="text-gray-600 mb-4">{service.description}</p>

                      {/* Stats Row */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4 text-sm">
                          <div className="flex items-center text-yellow-600">
                            <Star className="w-4 h-4 mr-1 fill-current" />
                            <span className="font-medium">{formatRating(service.rating)}</span>
                          </div>
                          <div className="text-gray-500">
                            {service.providers} providers
                          </div>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>

                      {/* CTA */}
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500">
                          Compare verified helpers to view exact visit fees.
                        </div>
                        <Button 
                          className={`bg-gradient-to-r ${service.gradient} hover:shadow-lg text-white border-0 rounded-xl px-6 py-2 transform transition-all duration-200 hover:scale-105`}
                          disabled={!service.available}
                          onClick={(e) => {
                            e.stopPropagation()
                            const params = new URLSearchParams({ serviceName: service.name })
                            window.location.href = `/services/${service.id}?` + params.toString()
                          }}
                        >
                          Book Now
                        </Button>
                      </div>
                    </div>

                    {/* Expanded Content */}
                    <Collapsible open={isExpanded}>
                      <CollapsibleContent className="px-6 pb-6 space-y-6">
                        <div className="border-t border-gray-100 pt-6">
                          {/* Services List */}
                          <div className="mb-6">
                            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                              <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                              What's Included
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                              {service.details.services.map((item, idx) => (
                                <div key={idx} className="flex items-center text-sm text-gray-600">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                                  {item}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Pricing Breakdown */}
                          <div className="mb-6 bg-gray-50 rounded-lg p-4">
                            <h4 className="font-semibold text-gray-900 mb-2">Pricing Transparency</h4>
                            <p className="text-sm text-gray-600">View live visit fees and ratings for every helper on the detailed service page before confirming your booking.</p>
                            <div className="flex items-center mt-2 text-sm">
                              <Shield className="w-4 h-4 text-green-600 mr-2" />
                              <span className="text-green-700 font-medium">{service.details.guarantee}</span>
                            </div>
                          </div>

                          {/* FAQ */}
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-3">Quick FAQ</h4>
                            <div className="space-y-3">
                              {service.details.faq.map((faq, idx) => (
                                <div key={idx} className="text-sm">
                                  <p className="font-medium text-gray-900 mb-1">Q: {faq.q}</p>
                                  <p className="text-gray-600 pl-4 border-l-2 border-blue-100">A: {faq.a}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {showBookingModal && selectedService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/40" onClick={closeBookingModal} />
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 z-10">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-blue-500 font-semibold mb-1">Schedule for later</p>
                  <h3 className="text-2xl font-semibold text-gray-900">Schedule {selectedService.name}</h3>
                  <p className="text-sm text-gray-500">Pick a convenient date and time. We will route you to payment next.</p>
                </div>
                <Badge className="bg-green-50 text-green-700 border-green-100">Verified helper</Badge>
              </div>
              {!scheduling ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">Choose how you'd like the service</p>
                  <div className="flex gap-3">
                        <button className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg" onClick={async () => {
                          try {
                            const immediateScheduledAt = new Date().toISOString()
                            const res = await bookingsApi.create({ service_id: selectedService.id, scheduled_at: immediateScheduledAt })
                            const authUser = getStoredAuthUser()
                            // Optional: update local cache for offline UI but keep schema aligned with profile filters
                            const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
                            const id = `B${Date.now()}`
                            const resolvedUserId = res.booking?.user_id || authUser?.id || authUser?._id || authUser?.userId || authUser?.user_id
                            const bookingLocal = {
                              id,
                              service: selectedService.name,
                              service_id: selectedService.id,
                              price: selectedService.price,
                              status: res.booking?.status || 'Booked',
                              bookingTime: 'Immediate',
                              scheduled_at: immediateScheduledAt,
                              created_at: res.booking?.created_at || new Date().toISOString(),
                              user_id: resolvedUserId,
                              userId: resolvedUserId,
                              user_email: res.booking?.user_email || authUser?.email,
                              userEmail: res.booking?.user_email || authUser?.email,
                              userName: res.booking?.user_name || authUser?.name,
                              provider: res.booking?.helper_name || 'Assigning provider',
                              providerId: res.booking?.helper_id || null,
                              provider_email: res.booking?.helper_email || null,
                              helper_id: res.booking?.helper_id || null
                            }
                            bookings.unshift(bookingLocal)
                            localStorage.setItem('bookings', JSON.stringify(bookings))
                            window.dispatchEvent(new Event('bookingsChanged'))
                            closeBookingModal()
                            // open tracking modal for immediate bookings
                            if (res && res.booking && res.booking.id) {
                              setTrackingBookingId(res.booking.id)
                              setTrackingBooking(res.booking)
                            }
                          } catch (err: any) {
                            console.error('Booking error', err)
                            // If the error indicates missing/invalid auth, redirect to login
                            const msg = String(err?.message || '')
                            if (msg.toLowerCase().includes('missing token') || msg.toLowerCase().includes('invalid token') || msg.toLowerCase().includes('unauthorized')) {
                              window.location.href = '/login'
                              return
                            }
                            alert(err?.message || 'Failed to create booking')
                          }
                        }}>Immediate</button>
                    <button className="flex-1 border border-gray-300 px-4 py-2 rounded-lg" onClick={() => { setScheduling(true); setScheduleError(null) }}>Schedule</button>
                  </div>
                  <div className="text-right">
                    <button className="text-sm text-gray-500" onClick={closeBookingModal}>Cancel</button>
                  </div>
                </div>
              ) : (
                <form onSubmit={async (e) => {
                  e.preventDefault()
                  setScheduleError(null)
                  if (!scheduleDate || !scheduleTime) {
                    setScheduleError('Please choose both date and time')
                    return
                  }
                  const parsed = new Date(`${scheduleDate}T${scheduleTime}`)
                  if (Number.isNaN(parsed.getTime())) {
                    setScheduleError('Selected date or time is invalid')
                    return
                  }
                  const dt = parsed.toISOString()
                  try {
                    const res = await bookingsApi.create({ service_id: selectedService.id, scheduled_at: dt })
                    const authUser = getStoredAuthUser()
                    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
                    const id = `B${Date.now()}`
                    const resolvedUserId = res.booking?.user_id || authUser?.id || authUser?._id || authUser?.userId || authUser?.user_id
                    const bookingLocal = {
                      id,
                      service: selectedService.name,
                      service_id: selectedService.id,
                      price: selectedService.price,
                      status: res.booking?.status || 'Scheduled',
                      scheduled_at: dt,
                      bookingTime: 'Scheduled',
                      created_at: res.booking?.created_at || new Date().toISOString(),
                      user_id: resolvedUserId,
                      userId: resolvedUserId,
                      user_email: res.booking?.user_email || authUser?.email,
                      userEmail: res.booking?.user_email || authUser?.email,
                      userName: res.booking?.user_name || authUser?.name,
                      provider: res.booking?.helper_name || 'Scheduled provider',
                      providerId: res.booking?.helper_id || null,
                      provider_email: res.booking?.helper_email || null,
                      helper_id: res.booking?.helper_id || null
                    }
                    bookings.unshift(bookingLocal)
                    localStorage.setItem('bookings', JSON.stringify(bookings))
                    window.dispatchEvent(new Event('bookingsChanged'))
                    closeBookingModal()
                    // scheduled bookings - optionally open tracking but not necessary
                    if (res && res.booking && res.booking.id) {
                      setTrackingBookingId(res.booking.id)
                      setTrackingBooking(res.booking)
                    }
                  } catch (err: any) {
                    console.error('Scheduling error', err)
                    const msg = String(err?.message || '')
                    if (msg.toLowerCase().includes('missing token') || msg.toLowerCase().includes('invalid token') || msg.toLowerCase().includes('unauthorized')) {
                      window.location.href = '/login'
                      return
                    }
                    alert(err?.message || 'Failed to schedule booking')
                  }
                }} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col text-sm font-medium text-gray-600">
                      Preferred date
                      <div className="relative mt-2">
                        <CalendarDays className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="date"
                          value={scheduleDate}
                          onChange={(e) => setScheduleDate(e.target.value)}
                          placeholder="DD-MM-YYYY"
                          className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-12 py-3 text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                          required
                        />
                      </div>
                    </label>
                    <label className="flex flex-col text-sm font-medium text-gray-600">
                      Preferred time
                      <div className="relative mt-2">
                        <Clock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="time"
                          value={scheduleTime}
                          onChange={(e) => setScheduleTime(e.target.value)}
                          placeholder="HH:MM"
                          className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-12 py-3 text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                          required
                        />
                      </div>
                    </label>
                  </div>
                  {scheduleError && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-2xl px-4 py-3">{scheduleError}</div>}
                  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button type="button" className="w-full sm:w-auto text-gray-600 border border-gray-200 rounded-2xl px-5 py-2.5 hover:bg-gray-50" onClick={closeBookingModal}>Cancel</button>
                      <button type="button" className="w-full sm:w-auto text-sm text-gray-500" onClick={() => { setScheduling(false); setScheduleError(null) }}>Back</button>
                    </div>
                    <button type="submit" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white rounded-2xl px-6 py-3 font-semibold shadow-lg shadow-blue-200">Continue to Payment</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Tracking modal */}
        {trackingBookingId && trackingBooking && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={() => { setTrackingBookingId(null); setTrackingBooking(null); }} />
            <div className="relative bg-white rounded-lg shadow-lg w-full max-w-md p-6 z-10">
              <h3 className="text-lg font-semibold mb-2">Tracking Booking #{trackingBooking.id}</h3>
              <p className="text-sm text-gray-600 mb-4">Service: {trackingBooking.service_name || selectedService?.name}</p>
              <div className="mb-4">
                <div className="text-sm text-gray-500">Status</div>
                <div className="font-medium text-lg">{trackingBooking.status}</div>
                {trackingBooking.helper_name && <div className="text-sm text-gray-600 mt-2">Provider: {trackingBooking.helper_name}</div>}
                {trackingBooking.scheduled_at && <div className="text-sm text-gray-600 mt-1">Scheduled at: {new Date(trackingBooking.scheduled_at).toLocaleString()}</div>}
              </div>
              <div className="flex justify-between">
                <button className="text-sm text-gray-500" onClick={() => { setTrackingBookingId(null); setTrackingBooking(null); }}>Close</button>
                <button className="bg-red-500 text-white px-4 py-2 rounded" onClick={async () => {
                  try {
                    await bookingsApi.cancel(trackingBookingId)
                    window.dispatchEvent(new Event('bookingsChanged'))
                    setTrackingBookingId(null)
                    setTrackingBooking(null)
                  } catch (e: any) {
                    alert('Failed to cancel booking')
                  }
                }}>Cancel Booking</button>
              </div>
            </div>
          </div>
        )}

        {/* Premium Emergency Banner */}
        <div className="bg-gradient-to-r from-red-500 to-pink-600 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h3 className="text-2xl font-bold mb-2 flex items-center">
                <div className="w-3 h-3 bg-white rounded-full mr-3 animate-pulse"></div>
                24/7 Emergency Service
              </h3>
              <p className="text-red-100 text-lg">
                Critical repairs can't wait. Get instant help from verified professionals.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="secondary" size="lg" className="bg-white text-red-600 hover:bg-red-50 rounded-xl px-8">
                <Phone className="w-5 h-5 mr-2" />
                Emergency Call
              </Button>
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white/10 rounded-xl px-8">
                <Clock className="w-5 h-5 mr-2" />
                Quick Booking
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}