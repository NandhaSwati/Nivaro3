import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/button'

const blogPosts = [
  {
    id: 1,
    title: 'Summer Maintenance Checklist for a Safe Home',
    excerpt: 'Keep your appliances, wiring, and plumbing ready for the scorching months with this easy-to-follow routine.',
    author: 'Team Nivaro',
    readTime: '6 min read',
    date: 'July 12, 2025',
    category: 'Home Tips',
    image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80',
    url: 'https://blog.nivaro.demo/summer-maintenance'
  },
  {
    id: 2,
    title: 'How to Pick the Right Helper for Specialized Repairs',
    excerpt: 'A quick decision framework to evaluate skill, certifications, and safety practices before you book.',
    author: 'Aditi Rao',
    readTime: '4 min read',
    date: 'August 03, 2025',
    category: 'Guides',
    image: 'https://images.unsplash.com/photo-1621905251918-48416c6b2b4e?auto=format&fit=crop&w=900&q=80',
    url: 'https://blog.nivaro.demo/choose-helper'
  },
  {
    id: 3,
    title: 'Inside Nivaro: How We Vet Every Service Professional',
    excerpt: 'We invest in background checks, mock jobs, and customer shadowing so you never have to worry.',
    author: 'Operations Team',
    readTime: '5 min read',
    date: 'September 18, 2025',
    category: 'Company',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80',
    url: 'https://blog.nivaro.demo/vetting-process'
  }
]

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-blue-50/30 to-white">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-4">Nivaro Journal</span>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Ideas, Tips & Helper Stories</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Learn how to maintain a safer home, get more from every service visit, and discover how our helper community delivers premium experiences.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map(post => (
            <article key={post.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col">
              <div className="h-48 w-full bg-gray-200">
                <img src={post.image} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center text-xs uppercase tracking-wide text-blue-600 font-semibold">
                  {post.category}
                  <span className="mx-2 text-gray-300">•</span>
                  {post.readTime}
                </div>
                <h2 className="mt-3 text-2xl font-bold text-gray-900">{post.title}</h2>
                <p className="mt-3 text-sm text-gray-600 flex-1">{post.excerpt}</p>
                <div className="mt-4 text-sm text-gray-500">By {post.author} — {post.date}</div>
                <Button
                  className="mt-6 bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => window.open(post.url, '_blank', 'noopener')}
                >
                  Read Story
                </Button>
              </div>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  )
}
