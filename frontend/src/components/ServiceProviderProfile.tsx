import { Card, CardContent, CardHeader } from "./ui/card"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { MapPin, Clock, Star, Shield, Phone, MessageCircle, CheckCircle } from "lucide-react"

interface ServiceProviderProfileProps {
  provider?: {
    id: string
    name: string
    avatar: string
    rating: number
    reviews: number
    distance: string
    eta: string
    skills: string[]
    verified: boolean
    completedJobs: number
    price: string
  }
}

export function ServiceProviderProfile({ provider }: ServiceProviderProfileProps) {
  // Default provider data for demo
  const defaultProvider = {
    id: "1",
    name: "Rajesh Kumar",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    rating: 4.9,
    reviews: 127,
    distance: "2.3 km",
    eta: "15-20 min",
    skills: ["Electrical Wiring", "Switch Repair", "Fan Installation", "Light Fitting"],
    verified: true,
    completedJobs: 450,
    price: "₹150"
  }

  const providerData = provider || defaultProvider

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Available Service Provider
          </h2>
          <p className="text-lg text-gray-600">
            Verified professional ready to help you
          </p>
        </div>

        <Card className="bg-white shadow-lg">
          <CardHeader className="pb-0">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={providerData.avatar} alt={providerData.name} />
                  <AvatarFallback>{providerData.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="text-xl font-semibold text-gray-900">{providerData.name}</h3>
                    {providerData.verified && (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <Shield className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 mr-1" />
                      <span className="font-medium">{providerData.rating}</span>
                      <span className="ml-1">({providerData.reviews} reviews)</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                      <span>{providerData.completedJobs} jobs completed</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">{providerData.price}</p>
                <p className="text-sm text-gray-500">Visit charge</p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Location & ETA */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{providerData.distance} away</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Clock className="w-4 h-4" />
                <span>ETA: {providerData.eta}</span>
              </div>
            </div>

            {/* Skills */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Specializations</h4>
              <div className="flex flex-wrap gap-2">
                {providerData.skills.map((skill, index) => (
                  <Badge key={index} variant="outline" className="text-blue-600 border-blue-200">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Recent Reviews */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Recent Reviews</h4>
              <div className="space-y-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">A</div>
                      <span className="text-sm font-medium">Anita S.</span>
                    </div>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 mr-1" />
                      <span className="text-sm">5.0</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">"Excellent work! Fixed my ceiling fan quickly and professionally."</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-medium">M</div>
                      <span className="text-sm font-medium">Manoj K.</span>
                    </div>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 mr-1" />
                      <span className="text-sm">4.8</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">"Very punctual and explained the problem clearly. Reasonable pricing."</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                <Phone className="w-4 h-4 mr-2" />
                Book Now
              </Button>
              <Button variant="outline" className="flex-1">
                <MessageCircle className="w-4 h-4 mr-2" />
                Chat with Provider
              </Button>
              <Button variant="outline">
                <Clock className="w-4 h-4 mr-2" />
                Schedule Later
              </Button>
            </div>

            {/* Safety Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h5 className="font-medium text-blue-900 mb-1">Your Safety Matters</h5>
                  <p className="text-sm text-blue-700">
                    All communication happens through the app. Your personal details are kept secure.
                    Emergency support available 24/7.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}