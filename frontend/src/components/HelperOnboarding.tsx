import { Card, CardContent } from "./ui/card"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Input } from "./ui/input"
import { Textarea } from "./ui/textarea"
import { Checkbox } from "./ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { 
  UserCheck, Upload, Shield, TrendingUp, Clock, 
  Star, Users, MapPin, Phone, Mail, IdCard, 
  Briefcase, DollarSign, Calendar, CheckCircle2,
  ArrowRight, Handshake
} from "lucide-react"
import { ImageWithFallback } from "./figma/ImageWithFallback"

const benefits = [
  {
    icon: DollarSign,
    title: "Flexible Earnings",
    description: "Earn ₹15,000 - ₹45,000+ monthly based on your skills and availability"
  },
  {
    icon: Clock,
    title: "Work Your Hours",
    description: "Complete freedom to choose when and where you work"
  },
  {
    icon: TrendingUp,
    title: "Growth Opportunities",
    description: "Build your reputation, gain new skills, and grow your client base"
  },
  {
    icon: Shield,
    title: "Secure Platform",
    description: "Guaranteed payments, insurance coverage, and 24/7 support"
  }
]

const steps = [
  {
    step: 1,
    title: "Complete Profile",
    description: "Fill out your details, upload ID, and verify your phone number",
    icon: UserCheck
  },
  {
    step: 2,
    title: "Add Skills",
    description: "Select your service categories and showcase your expertise",
    icon: Briefcase
  },
  {
    step: 3,
    title: "Document Upload",
    description: "Upload ID proof, skill certificates, and professional photos",
    icon: Upload
  },
  {
    step: 4,
    title: "Start Earning",
    description: "Get verified and start receiving job requests in your area",
    icon: Star
  }
]

const testimonials = [
  {
    name: "Rajesh Kumar",
    role: "Electrician",
    rating: 4.9,
    earnings: "₹35,000/month",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    quote: "Nivaro changed my life. I now earn double what I used to and have complete control over my schedule."
  },
  {
    name: "Priya Sharma",
    role: "House Cleaning",
    rating: 4.8,
    earnings: "₹28,000/month",
    image: "https://images.unsplash.com/photo-1494790108755-2616b60f3a8c?w=150&h=150&fit=crop&crop=face",
    quote: "The platform is so easy to use and customers are always respectful. Great support team too!"
  },
  {
    name: "Amit Singh",
    role: "Carpenter",
    rating: 5.0,
    earnings: "₹42,000/month",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    quote: "Best decision I made! Regular work, fair pricing, and I can focus on what I do best."
  }
]

export function HelperOnboarding() {
  return (
    <section className="py-20 bg-gradient-to-b from-white via-blue-50/30 to-green-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-medium text-sm mb-6">
            <Handshake className="w-4 h-4 mr-2" />
            Join Our Network
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Turn Your Skills Into <br/>
            <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Steady Income
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Join thousands of skilled professionals earning reliable income on India's most trusted home services platform.
          </p>
          <Button size="lg" className="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-2xl px-12 py-4 text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            Start Your Journey Today
            <ArrowRight className="w-6 h-6 ml-3" />
          </Button>
        </div>

        {/* Benefits Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {benefits.map((benefit, index) => {
            const IconComponent = benefit.icon
            return (
              <Card key={index} className="text-center border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-3">{benefit.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{benefit.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* How It Works */}
        <div className="mb-20">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-16">
            How to <span className="text-blue-600">Get Started</span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => {
              const IconComponent = step.icon
              return (
                <div key={index} className="text-center relative">
                  {/* Step Number */}
                  <div className="relative mb-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                      <IconComponent className="w-10 h-10 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 text-yellow-900 rounded-full flex items-center justify-center font-bold text-sm shadow-lg">
                      {step.step}
                    </div>
                    {/* Connecting Line */}
                    {index < steps.length - 1 && (
                      <div className="hidden lg:block absolute top-10 left-full w-full h-1 bg-gradient-to-r from-blue-200 to-green-200 transform -translate-y-1/2 z-0"></div>
                    )}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quick Application Form */}
        <div className="mb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Ready to <span className="text-green-600">Get Started?</span>
              </h2>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Fill out this quick form to begin your verification process. Our team will review your application and get back to you within 24 hours.
              </p>
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                  <span className="text-gray-700">Background verification included</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                  <span className="text-gray-700">Free skill assessment & training</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                  <span className="text-gray-700">24/7 support & guidance</span>
                </div>
              </div>
            </div>
            
            <Card className="shadow-2xl border-0">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Quick Application</h3>
                <form className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                      <Input placeholder="Enter your full name" className="rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                      <Input placeholder="+91 98765 43210" className="rounded-xl" />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                    <Input type="email" placeholder="your.email@example.com" className="rounded-xl" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                    <Select>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select your city" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mumbai">Mumbai</SelectItem>
                        <SelectItem value="delhi">Delhi</SelectItem>
                        <SelectItem value="bangalore">Bangalore</SelectItem>
                        <SelectItem value="pune">Pune</SelectItem>
                        <SelectItem value="hyderabad">Hyderabad</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Primary Skill *</label>
                    <Select>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select your main skill" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="electrician">Electrician</SelectItem>
                        <SelectItem value="plumber">Plumber</SelectItem>
                        <SelectItem value="carpenter">Carpenter</SelectItem>
                        <SelectItem value="appliance">Appliance Repair</SelectItem>
                        <SelectItem value="ac-ro">AC/RO Service</SelectItem>
                        <SelectItem value="cleaning">House Cleaning</SelectItem>
                        <SelectItem value="gardening">Gardening</SelectItem>
                        <SelectItem value="painting">Painting</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Experience (Years)</label>
                    <Select>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Years of experience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0-1">Less than 1 year</SelectItem>
                        <SelectItem value="1-3">1-3 years</SelectItem>
                        <SelectItem value="3-5">3-5 years</SelectItem>
                        <SelectItem value="5-10">5-10 years</SelectItem>
                        <SelectItem value="10+">More than 10 years</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Checkbox id="terms" />
                    <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed">
                      I agree to Nivaro's Terms of Service and Privacy Policy. I confirm that all information provided is accurate.
                    </label>
                  </div>

                  <Button className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl py-3 text-lg shadow-lg hover:shadow-xl transition-all duration-300">
                    Submit Application
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Success Stories */}
        <div className="mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-4">
            Success <span className="text-green-600">Stories</span>
          </h2>
          <p className="text-lg text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            See how our helpers are building successful careers and achieving financial independence.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <img 
                    src={testimonial.image} 
                    alt={testimonial.name}
                    className="w-20 h-20 rounded-full mx-auto mb-6 object-cover shadow-lg"
                  />
                  <h3 className="font-bold text-gray-900 mb-1">{testimonial.name}</h3>
                  <div className="flex items-center justify-center space-x-4 mb-4">
                    <Badge variant="outline">{testimonial.role}</Badge>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 mr-1 fill-current" />
                      <span className="font-medium">{testimonial.rating}</span>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-4">{testimonial.earnings}</div>
                  <p className="text-gray-600 text-sm leading-relaxed italic">"{testimonial.quote}"</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center bg-gradient-to-r from-blue-600 to-green-600 rounded-3xl p-12 text-white">
          <h3 className="text-3xl md:text-4xl font-bold mb-4">
            Your Success Story Starts Here
          </h3>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join 10,000+ professionals who trust Nivaro for their livelihood. Start earning today!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="rounded-xl px-8 py-4 text-lg">
              <Phone className="w-5 h-5 mr-2" />
              Call: +91-1800-NIVARO
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 rounded-xl px-8 py-4 text-lg">
              <Mail className="w-5 h-5 mr-2" />
              helpers@nivaro.in
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}