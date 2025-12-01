import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Search, Upload, Phone, ArrowRight, Shield, Clock, Star, Users } from "lucide-react"
import { ImageWithFallback } from "./figma/ImageWithFallback"

export function HeroSection() {
  return (
    <section className="relative bg-gradient-to-br from-blue-50 via-white to-green-50 py-20 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.blue.100),transparent)] opacity-20"></div>
      <div className="absolute inset-y-0 right-1/2 -z-10 mr-16 w-[200%] origin-bottom-left skew-x-[-30deg] bg-white shadow-xl shadow-blue-600/10 ring-1 ring-blue-50 sm:mr-28 lg:mr-0 xl:mr-16 xl:origin-center"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-10">
            {/* Main Headline */}
            <div className="space-y-6">
              <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-medium text-sm">
                <Shield className="w-4 h-4 mr-2" />
                Trusted by 50,000+ customers
              </div>
              
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Your trusted home & repair partner,{' '}
                <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-green-600 bg-clip-text text-transparent">
                  anytime, anywhere.
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed">
                Connect with verified professionals for premium home services. From emergency repairs to scheduled maintenance - we've got you covered.
              </p>
            </div>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                onClick={(e) => {
                  e.preventDefault()
                  const el = document.getElementById('services')
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  else window.location.href = '/#services'
                }}
              >
                <Search className="w-5 h-5 mr-3" />
                I Need Help
                <ArrowRight className="w-5 h-5 ml-3" />
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                className="border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 px-8 py-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-300"
              >
                <Users className="w-5 h-5 mr-3" />
                I Want to Help
                <ArrowRight className="w-5 h-5 ml-3" />
              </Button>
            </div>

            {/* Quick Search Option */}
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input 
                  placeholder="Quick search: 'AC repair', 'Plumbing emergency', 'Electrician near me'..."
                  className="pl-12 py-4 text-base border-0 bg-gray-50/80 rounded-xl shadow-sm focus:shadow-md transition-shadow duration-200"
                />
              </div>
              
              <div className="flex flex-wrap gap-3">
                <Button variant="ghost" size="sm" className="bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-full">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Image
                </Button>
                <Button variant="ghost" size="sm" className="bg-green-50 hover:bg-green-100 text-green-700 rounded-full">
                  <Phone className="w-4 h-4 mr-2" />
                  Emergency Call
                </Button>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-3 gap-6 pt-4">
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl mb-3 mx-auto">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <p className="font-semibold text-gray-900">100%</p>
                <p className="text-sm text-gray-600">Verified</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-3 mx-auto">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <p className="font-semibold text-gray-900">15 Min</p>
                <p className="text-sm text-gray-600">Avg Response</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-xl mb-3 mx-auto">
                  <Star className="w-6 h-6 text-yellow-600" />
                </div>
                <p className="font-semibold text-gray-900">4.8</p>
                <p className="text-sm text-gray-600">Rating</p>
              </div>
            </div>
          </div>

          {/* Right Content - Hero Visual */}
          <div className="lg:justify-self-end">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-green-500/20 rounded-3xl transform rotate-3"></div>
              <ImageWithFallback 
                src="https://images.unsplash.com/photo-1734519654307-ceb306e4073a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBob21lJTIwc2VydmljZSUyMHdvcmtlciUyMHRlYW18ZW58MXx8fHwxNzU2NzU3MTM1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Professional service team at work"
                className="rounded-3xl shadow-2xl w-full max-w-lg relative z-10 transform hover:scale-105 transition-transform duration-500"
              />
              
              {/* Floating Cards */}
              <div className="absolute -bottom-8 -left-8 bg-white rounded-2xl shadow-2xl p-5 border border-gray-50 z-20">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 bg-white rounded-full animate-pulse"></div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Rajesh Kumar</p>
                    <p className="text-sm text-gray-600 flex items-center">
                      <Star className="w-3 h-3 text-yellow-400 mr-1" />
                      4.9 • Electrician
                    </p>
                    <p className="text-xs text-green-600 font-medium">Available Now • 2.5 km</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute -top-8 -right-8 bg-white rounded-2xl shadow-xl p-4 border border-gray-50 z-20">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">15k+</div>
                  <div className="text-xs text-gray-600">Jobs Completed</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}