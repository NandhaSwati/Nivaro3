import { useEffect, useRef, useState } from 'react'
import { Avatar, AvatarFallback } from './ui/avatar'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { Calendar, ChevronDown, Clock, MapPin, Star } from 'lucide-react'
import { ScheduleModal } from './ScheduleModal'

export interface HelperProfile {
  id: number
  name: string
  rating: number
  fee_cents: number
  bio?: string | null
  experience_years?: number | null
  location_text?: string | null
}

interface ServiceBookingCardProps {
  helper: HelperProfile
  serviceName: string
  onStartBooking: (helper: HelperProfile, type: 'immediate' | 'scheduled', scheduledAt?: string) => Promise<void>
}

export function ServiceBookingCard({ helper, serviceName, onStartBooking }: ServiceBookingCardProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [error, setError] = useState<string | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!cardRef.current) return
      if (!cardRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const initials = helper.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'H'
  const price = helper.fee_cents ? `₹${Math.round(helper.fee_cents / 100)}` : 'Custom quote'

  function handleScheduleClick() {
    setDropdownOpen(false)
    setIsModalOpen(true)
    setError(null)
  }

  async function handleImmediateBooking() {
    setDropdownOpen(false)
    setError(null)
    await onStartBooking(helper, 'immediate')
  }

  async function handleContinueToPayment() {
    if (!scheduledDate || !scheduledTime) {
      setError('Please select both a date and time.')
      return
    }
    const timestamp = new Date(`${scheduledDate}T${scheduledTime}`)
    if (Number.isNaN(timestamp.getTime())) {
      setError('Please select a valid date and time.')
      return
    }
    setIsModalOpen(false)
    await onStartBooking(helper, 'scheduled', timestamp.toISOString())
    setScheduledDate('')
    setScheduledTime('')
  }

  return (
    <Card ref={cardRef} data-helper-card className="shadow-lg border border-gray-100 relative">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-start gap-4">
          <Avatar className="w-14 h-14 bg-blue-100 text-blue-600 font-semibold">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-gray-900">{helper.name}</h2>
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                <Star className="w-4 h-4 text-green-500 mr-1" />
                {helper.rating?.toFixed(1) || '4.5'}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 mt-1">{helper.bio || 'Reliable certified professional'}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-500" />
            <span>{helper.experience_years || 2}+ yrs experience</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-red-500" />
            <span>{helper.location_text || 'Citywide'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Starting at</p>
            <p className="text-2xl font-semibold text-gray-900">{price}</p>
          </div>
          <div className="relative">
            <Button
              className="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl px-5"
              onClick={(e) => {
                e.stopPropagation()
                setDropdownOpen((prev) => !prev)
              }}
            >
              Book Options
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-gray-100 shadow-xl bg-white z-20">
                <button
                  className="w-full text-left px-4 py-3 text-sm hover:bg-blue-50"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleImmediateBooking()
                  }}
                >
                  Immediate booking
                </button>
                <button
                  className="w-full text-left px-4 py-3 text-sm hover:bg-blue-50 flex items-center gap-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleScheduleClick()
                  }}
                >
                  <Calendar className="w-4 h-4 text-blue-500" />
                  Schedule for later
                </button>
              </div>
            )}
          </div>
        </div>
      </CardContent>

      <ScheduleModal
        helperName={helper.name || serviceName}
        isOpen={isModalOpen}
        dateValue={scheduledDate}
        timeValue={scheduledTime}
        error={error}
        onClose={() => {
          setIsModalOpen(false)
          setError(null)
        }}
        onDateChange={setScheduledDate}
        onTimeChange={setScheduledTime}
        onContinue={handleContinueToPayment}
      />
    </Card>
  )
}
