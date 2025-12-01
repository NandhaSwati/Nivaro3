import { Sparkles, Handshake, Clock, Shield, CheckCircle2, Quote } from 'lucide-react'

const benefits = [
  {
    icon: Sparkles,
    title: 'Curated pros only',
    description: 'Less than 8% of applicants get through our background and skill checks.'
  },
  {
    icon: Clock,
    title: '24/7 concierge',
    description: 'Live human help no matter the hour, even for same-day emergencies.'
  },
  {
    icon: Shield,
    title: 'Money-back cover',
    description: 'Up to ₹10,000 protection against damages or no-shows.'
  }
]

const testimonials = [
  {
    name: 'Shruthi S.',
    role: 'Product Manager • Bengaluru',
    quote:
      '“I booked an AC repair in two taps and the technician arrived in 20 minutes. The tracking + updates felt like ordering a cab.”'
  },
  {
    name: 'Chef Manoj',
    role: 'Cloud kitchen owner • Pune',
    quote:
      '“Recurring kitchen maintenance is now a single subscription. Helpers arrive with proper ID, toolkit, and neat uniforms.”'
  }
]

export function ExperienceHighlights() {
  return (
    <section className="relative py-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-cyan-500/5 to-green-500/5" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.15),transparent_50%)]" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/70 shadow border border-white/80 text-sm font-medium text-blue-700">
            <Handshake className="w-4 h-4 mr-2" />
            Why households stay with Nivaro
          </div>
          <h2 className="mt-6 text-4xl md:text-5xl font-bold text-gray-900">Designed for trust, speed & calm.</h2>
          <p className="mt-4 text-lg text-gray-600">
            We obsess over every micro-interaction so that your service booking feels like a curated luxury experience.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="bg-white rounded-3xl shadow-2xl border border-white/80 p-8 lg:p-10">
            <div className="grid sm:grid-cols-3 gap-6">
              {benefits.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="rounded-2xl bg-gray-50/70 p-6 border border-gray-100">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="font-semibold text-gray-900">{item.title}</p>
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">{item.description}</p>
                  </div>
                )
              })}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Avg. response', value: '11 min' },
                { label: 'Cities served', value: '35+' },
                { label: 'Repeat bookings', value: '72%' }
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-gray-100 bg-gradient-to-br from-white to-gray-50 p-5 text-center">
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-4 bg-blue-50/80 rounded-2xl p-4 border border-blue-100">
              <CheckCircle2 className="w-5 h-5 text-blue-600" />
              <p className="text-sm text-blue-800">
                Every helper carries digital ID, arrives in-track, and your address is never shared without OTP confirmation.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {testimonials.map((item) => (
              <div key={item.name} className="h-full rounded-3xl bg-gray-900 text-white p-8 shadow-2xl border border-white/10">
                <Quote className="w-10 h-10 text-blue-300" />
                <p className="mt-6 text-lg leading-relaxed text-gray-100">{item.quote}</p>
                <div className="mt-6">
                  <p className="font-semibold text-white">{item.name}</p>
                  <p className="text-sm text-gray-400">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
