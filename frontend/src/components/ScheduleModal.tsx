import React from 'react'
import { Calendar, Clock } from 'lucide-react'

interface ScheduleModalProps {
  helperName: string
  isOpen: boolean
  dateValue: string
  timeValue: string
  error?: string | null
  onClose: () => void
  onDateChange: (value: string) => void
  onTimeChange: (value: string) => void
  onContinue: () => void
}

export function ScheduleModal({
  helperName,
  isOpen,
  dateValue,
  timeValue,
  error,
  onClose,
  onDateChange,
  onTimeChange,
  onContinue,
}: ScheduleModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs uppercase tracking-[0.3em] text-blue-500 font-semibold mb-2">Schedule for later</p>
        <h2 className="text-2xl font-semibold text-gray-900">Schedule {helperName}</h2>
        <p className="text-sm text-gray-500 mt-2">Pick a convenient date and time for your service.</p>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-sm font-medium text-gray-600">
            Preferred date
            <div className="relative mt-2">
              <Calendar className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={dateValue}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-12 py-3 text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
              />
            </div>
          </label>
          <label className="text-sm font-medium text-gray-600">
            Preferred time
            <div className="relative mt-2">
              <Clock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="time"
                value={timeValue}
                onChange={(e) => onTimeChange(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-12 py-3 text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
              />
            </div>
          </label>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between sm:items-center">
          <button
            type="button"
            className="w-full sm:w-auto rounded-2xl border border-gray-200 px-6 py-3 text-gray-700 hover:bg-gray-50"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="w-full sm:w-auto rounded-2xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-700"
            onClick={onContinue}
          >
            Continue to Payment
          </button>
        </div>
      </div>
    </div>
  )
}
