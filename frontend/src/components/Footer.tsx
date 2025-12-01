import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Badge } from "./ui/badge"
import { 
  MapPin, Phone, Mail, Facebook, Twitter, Instagram, Linkedin,
  Star, Shield, Clock, Users, Award, Heart, Download, Play
} from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-gradient-to-b from-gray-900 to-black text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-green-900/20 opacity-50"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
        {/* Trust Indicators */}
        <div className="text-center mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Users className="w-8 h-8 text-blue-400 mr-2" />
                <span className="text-3xl font-bold">50k+</span>
              </div>
              <p className="text-gray-400">Happy Customers</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Shield className="w-8 h-8 text-green-400 mr-2" />
                <span className="text-3xl font-bold">100%</span>
              </div>
              <p className="text-gray-400">Verified Helpers</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Star className="w-8 h-8 text-yellow-400 mr-2" />
                <span className="text-3xl font-bold">4.8</span>
              </div>
              <p className="text-gray-400">Average Rating</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Award className="w-8 h-8 text-purple-400 mr-2" />
                <span className="text-3xl font-bold">15+</span>
              </div>
              <p className="text-gray-400">Cities Served</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Company Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <h3 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
                Nivaro
              </h3>
              <p className="text-lg text-gray-300 leading-relaxed">
                India's most trusted platform connecting skilled professionals with homeowners. 
                Premium quality, transparent pricing, guaranteed satisfaction.
              </p>
              <div className="flex items-center space-x-2">
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                  <Heart className="w-3 h-3 mr-1 fill-current" />
                  Made in India
                </Badge>
              </div>
            </div>
            
            {/* App Download */}
            <div className="space-y-4">
              <h5 className="font-semibold text-white">Download Our App</h5>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className="border-gray-600 text-white hover:bg-gray-800 rounded-xl">
                  <Play className="w-4 h-4 mr-2" />
                  Play Store
                </Button>
                <Button variant="outline" className="border-gray-600 text-white hover:bg-gray-800 rounded-xl">
                  <Download className="w-4 h-4 mr-2" />
                  App Store
                </Button>
              </div>
            </div>

            {/* Social Media */}
            <div className="space-y-4">
              <h5 className="font-semibold text-white">Follow Us</h5>
              <div className="flex space-x-4">
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl p-3">
                  <Facebook className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl p-3">
                  <Twitter className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-pink-400 hover:bg-pink-500/10 rounded-xl p-3">
                  <Instagram className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl p-3">
                  <Linkedin className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Services */}
          <div className="space-y-6">
            <h4 className="font-bold text-white text-lg">Services</h4>
            <div className="space-y-3">
              <a href="#" className="block text-gray-300 hover:text-blue-400 transition-colors">Electrician</a>
              <a href="#" className="block text-gray-300 hover:text-blue-400 transition-colors">Plumber</a>
              <a href="#" className="block text-gray-300 hover:text-blue-400 transition-colors">Carpenter</a>
              <a href="#" className="block text-gray-300 hover:text-blue-400 transition-colors">Gas Stove Repair</a>
              <a href="#" className="block text-gray-300 hover:text-blue-400 transition-colors">AC/RO Service</a>
              <a href="#" className="block text-gray-300 hover:text-blue-400 transition-colors">Appliance Repair</a>
              <a href="#" className="block text-gray-300 hover:text-blue-400 transition-colors">Pest Control</a>
              <a href="#" className="block text-gray-300 hover:text-blue-400 transition-colors">Gardening</a>
            </div>
          </div>

          {/* For Helpers */}
          <div className="space-y-6">
            <h4 className="font-bold text-white text-lg">For Helpers</h4>
            <div className="space-y-3">
              <a href="#" className="block text-gray-300 hover:text-green-400 transition-colors">Join as Helper</a>
              <a href="#" className="block text-gray-300 hover:text-green-400 transition-colors">Helper Dashboard</a>
              <a href="#" className="block text-gray-300 hover:text-green-400 transition-colors">Earnings Guide</a>
              <a href="#" className="block text-gray-300 hover:text-green-400 transition-colors">Training Resources</a>
              <a href="#" className="block text-gray-300 hover:text-green-400 transition-colors">Helper Support</a>
              <a href="#" className="block text-gray-300 hover:text-green-400 transition-colors">Success Stories</a>
            </div>
          </div>

          {/* Support & Legal */}
          <div className="space-y-6">
            <h4 className="font-bold text-white text-lg">Support</h4>
            <div className="space-y-3">
              <a href="#" className="block text-gray-300 hover:text-yellow-400 transition-colors">Help Center</a>
              <a href="#" className="block text-gray-300 hover:text-yellow-400 transition-colors">Safety Guidelines</a>
              <a href="#" className="block text-gray-300 hover:text-yellow-400 transition-colors">Terms of Service</a>
              <a href="#" className="block text-gray-300 hover:text-yellow-400 transition-colors">Privacy Policy</a>
              <a href="#" className="block text-gray-300 hover:text-yellow-400 transition-colors">Blog & Resources</a>
              <a href="#" className="block text-gray-300 hover:text-yellow-400 transition-colors">Contact Us</a>
            </div>

            {/* Contact Info */}
            <div className="space-y-4 pt-4 border-t border-gray-800">
              <h5 className="font-semibold text-white">Contact Info</h5>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-gray-300">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Phone className="w-4 h-4 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm">24/7 Helpline</p>
                    <p className="font-medium">+91-1800-NIVARO</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-gray-300">
                  <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <Mail className="w-4 h-4 text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm">Email Support</p>
                    <p className="font-medium">help@nivaro.in</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter */}
        <div className="mt-16 bg-gradient-to-r from-blue-900/50 to-green-900/50 rounded-2xl p-8 text-center">
          <h4 className="font-bold text-white text-xl mb-2">Stay Updated</h4>
          <p className="text-gray-300 mb-6">Get tips, offers, and updates delivered to your inbox</p>
          <div className="max-w-md mx-auto">
            <div className="flex space-x-3">
              <Input 
                placeholder="Enter your email"
                className="bg-white/10 border-white/20 text-white placeholder-gray-400 rounded-xl"
              />
              <Button className="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl px-6">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-16 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-6">
              <p className="text-gray-400">© 2024 Nivaro Technologies Pvt. Ltd.</p>
              <div className="flex items-center space-x-1 text-gray-400">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Response time: &lt; 15 min</span>
              </div>
            </div>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Careers</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Press</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Investors</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Partnerships</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}