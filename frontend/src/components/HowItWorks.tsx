import { Search, UserCheck, Calendar, CheckCircle } from "lucide-react"

const steps = [
  {
    icon: Search,
    title: "Choose Service",
    description: "Select the service you need or describe your problem with photos",
    step: "1"
  },
  {
    icon: UserCheck,
    title: "Find Professional",
    description: "Get matched with verified professionals near you with instant pricing",
    step: "2"
  },
  {
    icon: Calendar,
    title: "Book & Schedule",
    description: "Choose your preferred time slot or book immediately for urgent needs",
    step: "3"
  },
  {
    icon: CheckCircle,
    title: "Get It Fixed",
    description: "Track your professional in real-time and get your problem solved",
    step: "4"
  }
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            How Nivaro Works
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Getting your home repairs done has never been easier. Follow these simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const IconComponent = step.icon
            return (
              <div key={index} className="text-center">
                {/* Step Number & Icon */}
                <div className="relative mb-6">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {step.step}
                  </div>
                  {/* Connecting Line */}
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gray-300 transform -translate-y-1/2 z-0"></div>
                  )}
                </div>

                {/* Step Content */}
                <div className="space-y-2">
                  <h3 className="font-semibold text-gray-900">{step.title}</h3>
                  <p className="text-gray-600 text-sm">{step.description}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Trust & Safety */}
        <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Verified Professionals</h3>
              <p className="text-gray-600 text-sm">All service providers undergo background verification and skill assessment</p>
            </div>
            <div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="w-6 h-6 text-blue-600 font-bold">₹</div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Transparent Pricing</h3>
              <p className="text-gray-600 text-sm">No hidden charges. See the exact price before booking your service</p>
            </div>
            <div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="w-6 h-6 text-purple-600">🛡️</div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Safe & Secure</h3>
              <p className="text-gray-600 text-sm">Secure payments, insured professionals, and 24/7 customer support</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}