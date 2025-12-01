import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/button'
import { CheckCircle, Shield, Phone, Sparkles } from 'lucide-react'

const steps = [
  {
    step: '01',
    title: 'Tell us what you need',
    description: 'Pick a service, share a quick note, and select your preferred time slot. It takes less than a minute.',
  },
  {
    step: '02',
    title: 'Match with a verified helper',
    description: 'We show you top-rated professionals nearby, complete with reviews, pricing, and live availability.',
  },
  {
    step: '03',
    title: 'Track and manage in-app',
    description: 'Stay updated as your helper travels, chats with you, and completes the service. Reschedule anytime.',
  },
  {
    step: '04',
    title: 'Pay securely & review',
    description: 'Pay online or after the visit, rate your experience, and unlock loyalty credits for the next booking.',
  }
]

const faqs = [
  {
    question: 'Are the helpers background checked?',
    answer: 'Yes. Every helper goes through identity verification, police records, trial jobs, and customer shadowing before listing.'
  },
  {
    question: 'Can I reschedule without fees?',
    answer: 'Absolutely. Reschedule or cancel up to 3 hours before the visit with zero penalty charges.'
  },
  {
    question: 'What if I need emergency support?',
    answer: 'Use the red "Emergency" button inside the app header or call the hotline. We send the nearest on-duty helper instantly.'
  }
]

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-white">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <section className="text-center space-y-6">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold">
            <Sparkles className="w-4 h-4 mr-2" />
            How Nivaro Works
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900">Service help in four simple moves</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            The fastest way to fix things at home. Every workflow is tracked, insured, and supported by our concierge team.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {steps.map(step => (
            <div key={step.step} className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 relative overflow-hidden">
              <span className="absolute top-6 right-6 text-5xl font-black text-gray-100">{step.step}</span>
              <h3 className="text-2xl font-semibold text-gray-900">{step.title}</h3>
              <p className="mt-4 text-gray-600 leading-relaxed">{step.description}</p>
              <div className="mt-6 inline-flex items-center text-sm text-blue-600 font-medium">
                <CheckCircle className="w-4 h-4 mr-2" />
                Guaranteed step
              </div>
            </div>
          ))}
        </section>

        <section className="bg-white rounded-3xl border border-gray-100 shadow-2xl p-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Safety & support on every job</h2>
            <p className="mt-4 text-gray-600">From real-time location tracking to insurance-backed visits, we make sure your home and helper stay protected.</p>
            <ul className="mt-6 space-y-4 text-gray-700">
              <li className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-green-600 mt-1" />
                <span>₹25,000 coverage for accidental damages during service.</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-blue-600 mt-1" />
                <span>Dedicated helpline and WhatsApp concierge for real-time help.</span>
              </li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl text-white p-8 space-y-6">
            <h3 className="text-2xl font-semibold">Need help right now?</h3>
            <p className="text-blue-100 text-sm">Our emergency desk assigns a helper in under 15 minutes for critical repairs.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button className="bg-white text-blue-700 hover:bg-blue-50 flex-1">Call Emergency Desk</Button>
              <Button variant="outline" className="border-white text-white hover:bg-white/10 flex-1">Open Live Chat</Button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {faqs.map(faq => (
            <div key={faq.question} className="bg-white border border-gray-100 rounded-2xl p-6 shadow">
              <p className="font-semibold text-gray-900">{faq.question}</p>
              <p className="mt-3 text-sm text-gray-600">{faq.answer}</p>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  )
}
