import { Card, CardContent } from "./ui/card"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { BookOpen, Video, Wrench, Lightbulb, Clock, ArrowRight, Eye } from "lucide-react"
import { ImageWithFallback } from "./figma/ImageWithFallback"

const blogPosts = [
  {
    id: 1,
    title: "5 DIY Electrical Fixes Every Homeowner Should Know",
    excerpt: "Simple electrical repairs you can safely do yourself before calling a professional.",
    category: "DIY Guide",
    readTime: "5 min read",
    views: "2.3k",
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJpY2FsJTIwZGl5JTIwaG9tZSUyMHJlcGFpciUyMHNhZmV0eXxlbnwxfHx8fDE3NTY3NTcxNDZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    type: "article",
    featured: true
  },
  {
    id: 2,
    title: "Home Safety Checklist: Monthly Maintenance Tips",
    excerpt: "Keep your home safe and avoid costly repairs with this comprehensive monthly checklist.",
    category: "Safety Guide",
    readTime: "8 min read",
    views: "1.8k",
    image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob21lJTIwc2FmZXR5JTIwY2hlY2tsaXN0JTIwbWFpbnRlbmFuY2V8ZW58MXx8fHwxNzU2NzU3MTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    type: "article",
    featured: false
  },
  {
    id: 3,
    title: "When NOT to DIY: Red Flags for Professional Help",
    excerpt: "Learn to recognize when home repairs require professional expertise for safety and quality.",
    category: "Safety Tips",
    readTime: "6 min read",
    views: "3.1k",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3YXJuaW5nJTIwc2lnbiUyMGRhbmdlciUyMGhvbWUlMjByZXBhaXJ8ZW58MXx8fHwxNzU2NzU3MTQ4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    type: "article",
    featured: false
  },
  {
    id: 4,
    title: "Essential Tools Every Home Should Have",
    excerpt: "A complete guide to building your home toolkit for emergency repairs and maintenance.",
    category: "Tool Guide",
    readTime: "10 min read",
    views: "4.2k",
    image: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b29scyUyMGhvbWUlMjByZXBhaXIlMjBlc3NlbnRpYWx8ZW58MXx8fHwxNTY3NTcxNDl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    type: "article",
    featured: false
  }
]

const videos = [
  {
    id: 1,
    title: "How to Fix a Leaky Tap in Under 10 Minutes",
    duration: "9:32",
    views: "12k",
    thumbnail: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0YXAlMjBsZWFrJTIwcmVwYWlyJTIwcGx1bWJpbmclMjBmaXglMjBob21lfGVufDF8fHx8MTc1Njc1NzE1MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: 2,
    title: "Basic Electrical Safety for Homeowners",
    duration: "15:24",
    views: "8.5k",
    thumbnail: "https://images.unsplash.com/photo-1609206099851-6edb9d5e5f6f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJpY2FsJTIwc2FmZXR5JTIwaG9tZSUyMG93bmVyc3xlbnwxfHx8fDE3NTY3NTcxNTF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  }
]

const dailyTip = {
  title: "Daily Pro Tip",
  content: "Before calling a plumber for a clogged drain, try this: Pour hot water down the drain, followed by baking soda, then white vinegar. Cover with a plug for 15 minutes, then flush with more hot water.",
  category: "Plumbing"
}

export function BlogResources() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-full font-medium text-sm mb-6">
            <BookOpen className="w-4 h-4 mr-2" />
            Learn & Save
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Knowledge <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">Center</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Empower yourself with DIY tips, safety guides, and expert insights. Learn when to fix it yourself and when to call the pros.
          </p>
        </div>

        {/* Daily Tip */}
        <div className="mb-12">
          <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-0 shadow-lg">
            <CardContent className="p-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                  <Lightbulb className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-xl font-bold text-gray-900">{dailyTip.title}</h3>
                    <Badge className="bg-blue-100 text-blue-800">{dailyTip.category}</Badge>
                  </div>
                  <p className="text-gray-700 text-lg leading-relaxed">{dailyTip.content}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Featured Article */}
        <div className="mb-12">
          {blogPosts
            .filter(post => post.featured)
            .map(post => (
              <Card key={post.id} className="overflow-hidden border-0 shadow-xl bg-gradient-to-r from-white to-gray-50">
                <CardContent className="p-0">
                  <div className="grid md:grid-cols-2 gap-0">
                    <div className="relative h-64 md:h-auto">
                      <ImageWithFallback 
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-yellow-500 text-white">Featured</Badge>
                      </div>
                    </div>
                    <div className="p-8 flex flex-col justify-center">
                      <div className="mb-4">
                        <Badge variant="outline" className="mb-3">{post.category}</Badge>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">{post.title}</h3>
                        <p className="text-gray-600 text-lg leading-relaxed mb-6">{post.excerpt}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {post.readTime}
                          </div>
                          <div className="flex items-center">
                            <Eye className="w-4 h-4 mr-1" />
                            {post.views}
                          </div>
                        </div>
                        <Button className="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl px-6">
                          Read More
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        {/* Articles Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {blogPosts
            .filter(post => !post.featured)
            .map(post => (
              <Card key={post.id} className="group cursor-pointer border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                <CardContent className="p-0 overflow-hidden rounded-2xl">
                  <div className="relative h-48">
                    <ImageWithFallback 
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-white/90 text-gray-800">{post.category}</Badge>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">{post.title}</h3>
                    <p className="text-gray-600 mb-4 text-sm leading-relaxed">{post.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 text-xs text-gray-500">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {post.readTime}
                        </div>
                        <div className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          {post.views}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 p-0">
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        {/* Video Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
            <Video className="w-6 h-6 mr-3 text-red-600" />
            Video Tutorials
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {videos.map(video => (
              <Card key={video.id} className="group cursor-pointer border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-0 overflow-hidden rounded-2xl">
                  <div className="relative">
                    <ImageWithFallback 
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center">
                        <div className="w-0 h-0 border-l-[8px] border-l-white border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent ml-1"></div>
                      </div>
                    </div>
                    <div className="absolute bottom-4 right-4 bg-black/80 text-white px-2 py-1 rounded text-sm">
                      {video.duration}
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-gray-900 mb-2">{video.title}</h4>
                    <div className="flex items-center text-sm text-gray-500">
                      <Eye className="w-4 h-4 mr-1" />
                      {video.views} views
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-to-r from-blue-50 to-green-50 rounded-3xl p-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Can't Fix It Yourself?
          </h3>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            No problem! Our verified professionals are ready to help with any repair, big or small.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl px-8">
              <Wrench className="w-5 h-5 mr-2" />
              Book a Professional
            </Button>
            <Button variant="outline" size="lg" className="rounded-xl px-8">
              Browse All Articles
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}