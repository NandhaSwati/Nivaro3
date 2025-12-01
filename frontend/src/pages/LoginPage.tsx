import React, { useState } from 'react'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { ImageWithFallback } from '../components/figma/ImageWithFallback'
import { authApi } from '../lib/api'
import { Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await authApi.login({ email, password })
      const { token, user } = res
      localStorage.setItem('auth_token', token)
      localStorage.setItem('auth_user', JSON.stringify(user))
      window.dispatchEvent(new Event('authChanged'))
      // redirect to home after login
      window.location.href = '/'
    } catch (err: any) {
      console.error('Login error', err)
      const msg = err?.message || String(err)
      if (msg.includes('Failed to fetch')) {
        setError('Cannot reach the backend. Make sure the API gateway and auth service are running.')
      } else {
        setError(err?.message || 'Login failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <section className="relative bg-gradient-to-br from-blue-50 via-white to-green-50 py-20 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.blue.100),transparent)] opacity-20"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-medium text-sm">
                  Sign in to your account
                </div>

                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-green-600 bg-clip-text text-transparent">Welcome back</span>
                </h1>

                <p className="text-lg text-gray-600 leading-relaxed">
                  Sign in to continue and manage your bookings or helper profile.
                </p>

                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-6 w-full max-w-md">
                  <form onSubmit={submit} className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-600">Email</label>
                      <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Password</label>
                      <div className="relative">
                        <Input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? 'text' : 'password'} required />
                        <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500">
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    {error && <div className="text-sm text-red-600">{error}</div>}
                    <div className="flex items-center justify-between">
                      <Button type="submit" disabled={loading} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl shadow-lg">
                        {loading ? 'Signing in...' : 'Sign in'}
                      </Button>
                      <Button variant="ghost" onClick={() => { window.location.href = '/register' }}>Create account</Button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="lg:justify-self-end">
                <div className="relative max-w-lg">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-green-500/20 rounded-3xl transform rotate-3"></div>
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1080&auto=format&fit=crop"
                    alt="Service team"
                    className="rounded-3xl shadow-2xl w-full relative z-10"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
