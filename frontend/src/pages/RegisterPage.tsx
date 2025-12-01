import React, { useEffect, useState } from 'react'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { ImageWithFallback } from '../components/figma/ImageWithFallback'
import { authApi, servicesApi, helpersApi } from '../lib/api'
import { Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<'helper'|'user'>('user')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [services, setServices] = useState<any[]>([])
  const [serviceMode, setServiceMode] = useState<'existing' | 'new'>('existing')
  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [customServiceName, setCustomServiceName] = useState('')
  const [customServiceDescription, setCustomServiceDescription] = useState('')
  const [helperFee, setHelperFee] = useState('')
  const [helperExperience, setHelperExperience] = useState('')
  const [helperLocation, setHelperLocation] = useState('')
  const [helperBio, setHelperBio] = useState('')

  useEffect(() => {
    servicesApi.getAll()
      .then(res => setServices(res.services || []))
      .catch(err => console.warn('Unable to load services', err))
  }, [])

  useEffect(() => {
    if (role !== 'helper') {
      setServiceMode('existing')
      setSelectedServiceId('')
      setCustomServiceName('')
      setCustomServiceDescription('')
      setHelperFee('')
      setHelperExperience('')
      setHelperLocation('')
      setHelperBio('')
    }
  }, [role])

  const parseCurrencyInput = (value: string) => {
    if (!value?.trim()) return null
    const numeric = Number(value)
    if (!Number.isFinite(numeric)) return null
    return Math.max(0, Math.round(numeric * 100))
  }

  const validateHelperFields = () => {
    if (role !== 'helper') return null
    if (serviceMode === 'existing' && !selectedServiceId) return 'Choose the service you want to provide.'
    if (serviceMode === 'new' && !customServiceName.trim()) return 'Provide a name for the service you are adding.'
    if (!helperFee.trim()) return 'Enter the service charge you usually collect.'
    return null
  }

  async function upsertHelperProfile() {
    if (role !== 'helper') return
    let resolvedServiceId: number | null = serviceMode === 'existing' ? Number(selectedServiceId) : null
    if (serviceMode === 'new') {
      const priceCents = parseCurrencyInput(helperFee) ?? 15000
      const created = await servicesApi.create({
        name: customServiceName.trim(),
        description: customServiceDescription.trim() || null,
        price_cents: priceCents,
        base_price_cents: priceCents,
      })
      resolvedServiceId = created.service?.id || null
    }
    if (!resolvedServiceId) throw new Error('We could not resolve the service you selected.')
    const feeCents = parseCurrencyInput(helperFee) ?? 0
    await helpersApi.updateMe({
      service_id: resolvedServiceId,
      name: name.trim() || 'Helper',
      bio: helperBio.trim() || null,
      fee_cents: feeCents,
      experience_years: Number(helperExperience) || 0,
      location_text: helperLocation.trim() || null,
    })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const helperValidation = validateHelperFields()
    if (helperValidation) {
      setError(helperValidation)
      return
    }
    setLoading(true)
    try {
      const res = await authApi.register({ name, email, password, role, phone: phone.trim() || null })
      const { token, user } = res
      localStorage.setItem('auth_token', token)
      localStorage.setItem('auth_user', JSON.stringify(user))
      if (role === 'helper') {
        await upsertHelperProfile()
      }
      window.dispatchEvent(new Event('authChanged'))
      window.location.href = '/'
    } catch (err: any) {
      console.error('Register error', err)
      const msg = err?.message || String(err)
      if (msg.includes('Failed to fetch')) {
        setError('Cannot reach the backend. Make sure the API gateway and auth service are running.')
      } else {
        setError(err?.message || 'Registration failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <section className="relative bg-gradient-to-br from-blue-50 via-white to-green-50 py-16 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.blue.100),transparent)] opacity-20"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-green-600 bg-clip-text text-transparent">Join Nivaro</span>
                </h1>
                <p className="text-lg text-gray-600">Create an account to request and manage services.</p>

                <div className="mt-6 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-6 w-full max-w-lg">
                  <form onSubmit={submit} className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-600 block mb-2">Full name</label>
                      <Input placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} type="text" required className="py-3" />
                    </div>

                    <div>
                      <label className="text-sm text-gray-600 block mb-2">Email</label>
                      <Input placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="py-3" />
                    </div>

                    <div>
                      <label className="text-sm text-gray-600 block mb-2">Phone</label>
                      <Input placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" className="py-3" />
                    </div>

                    <div>
                      <label className="text-sm text-gray-600 block mb-2">Password</label>
                      <div className="relative">
                        <Input placeholder="Choose a secure password" value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? 'text' : 'password'} required className="py-3" />
                        <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500">
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-600 block mb-2">Account type</label>
                      <div className="flex gap-3">
                        <label className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer ${role==='user'? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}>
                          <input className="accent-blue-600" type="radio" name="role" value="user" checked={role==='user'} onChange={() => setRole('user')} />
                          <span className="text-sm">Seeker</span>
                        </label>
                        <label className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer ${role==='helper'? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}>
                          <input className="accent-blue-600" type="radio" name="role" value="helper" checked={role==='helper'} onChange={() => setRole('helper')} />
                          <span className="text-sm">Helper</span>
                        </label>
                      </div>
                    </div>

                    {role === 'helper' && (
                      <div className="space-y-4 border rounded-2xl border-blue-100 bg-blue-50/50 p-4">
                        <div>
                          <p className="text-sm font-semibold text-blue-900">Share your service details</p>
                          <p className="text-xs text-blue-700/80">We will list you immediately under the service you pick.</p>
                        </div>
                        <div className="flex gap-3 text-sm">
                          {(['existing', 'new'] as const).map(opt => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setServiceMode(opt)}
                              className={`flex-1 rounded-xl border px-3 py-2 ${serviceMode === opt ? 'border-blue-500 bg-white text-blue-700 shadow-sm' : 'border-gray-200 text-gray-600'}`}
                            >
                              {opt === 'existing' ? 'Choose existing service' : 'Add new service'}
                            </button>
                          ))}
                        </div>
                        {serviceMode === 'existing' ? (
                          <div>
                            <label className="text-sm text-gray-600 block mb-1">Select service</label>
                            <div className="relative">
                              <select
                                value={selectedServiceId}
                                onChange={(e) => setSelectedServiceId(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                              >
                                <option value="">Choose a category</option>
                                {services.map((svc) => (
                                  <option key={svc.id} value={svc.id}>{svc.name}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ) : (
                          <div className="grid gap-3">
                            <div>
                              <label className="text-sm text-gray-600 block mb-1">Service name</label>
                              <Input placeholder="E.g. Appliance repair" value={customServiceName} onChange={(e) => setCustomServiceName(e.target.value)} required={serviceMode === 'new'} />
                            </div>
                            <div>
                              <label className="text-sm text-gray-600 block mb-1">Description</label>
                              <Textarea rows={2} placeholder="Tell seekers what you handle" value={customServiceDescription} onChange={(e) => setCustomServiceDescription(e.target.value)} />
                            </div>
                          </div>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="text-sm text-gray-600 block mb-1">Service charge (₹)</label>
                            <Input type="number" min="0" placeholder="250" value={helperFee} onChange={(e) => setHelperFee(e.target.value)} required />
                          </div>
                          <div>
                            <label className="text-sm text-gray-600 block mb-1">Experience (years)</label>
                            <Input type="number" min="0" placeholder="3" value={helperExperience} onChange={(e) => setHelperExperience(e.target.value)} />
                          </div>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600 block mb-1">Service location</label>
                          <Input placeholder="Neighborhood or city" value={helperLocation} onChange={(e) => setHelperLocation(e.target.value)} />
                        </div>
                        <div>
                          <label className="text-sm text-gray-600 block mb-1">Short bio</label>
                          <Textarea rows={3} placeholder="Share certifications or specialties" value={helperBio} onChange={(e) => setHelperBio(e.target.value)} />
                        </div>
                      </div>
                    )}

                    {error && <div className="text-sm text-red-600">{error}</div>}

                    <div className="flex flex-col sm:flex-row items-center gap-3 justify-between">
                      <Button type="submit" disabled={loading} size="lg" className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg w-full sm:w-auto">{loading ? 'Creating...' : 'Create account'}</Button>
                      <Button type="button" variant="ghost" onClick={() => { window.location.href = '/login' }} className="w-full sm:w-auto">Sign in</Button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="lg:justify-self-end hidden md:block">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-green-500/20 rounded-3xl transform rotate-3"></div>
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1080&auto=format&fit=crop"
                    alt="Join team"
                    className="rounded-3xl shadow-2xl w-full max-w-md relative z-10"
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
