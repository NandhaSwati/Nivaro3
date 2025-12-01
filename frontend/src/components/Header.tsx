import { Button } from "./ui/button"
import { MapPin, Bell, User, Menu, BookOpen, Wrench, Search } from "lucide-react"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from './ui/dropdown-menu'
import React, { FormEvent, useEffect, useMemo, useState } from 'react'
import { servicesApi } from '../lib/api'

export function Header() {
  const [user, setUser] = useState<any | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const fallbackServices = useMemo(() => ({
    home: [
      { label: 'Electrician', id: 1 },
      { label: 'Plumber', id: 2 },
      { label: 'Carpenter', id: 3 },
      { label: 'Gas Stove Repair', id: 4 }
    ],
    specialized: [
      { label: 'AC/RO Service', id: 5 },
      { label: 'Appliance Repair', id: 6 },
      { label: 'Pest Cleaning', id: 7 },
      { label: 'Gardening', id: 8 }
    ]
  }), [])
  const [dynamicServices, setDynamicServices] = useState<{ id: number; label: string }[]>([])
  const searchableServices = useMemo(() => {
    const seen = new Map<string, { id: number; label: string }>()
    const push = (svc: { id: number; label: string }) => {
      const key = svc.label.toLowerCase()
      if (!seen.has(key)) seen.set(key, svc)
    }
    ;[...fallbackServices.home, ...fallbackServices.specialized].forEach(push)
    dynamicServices.forEach(push)
    return Array.from(seen.values())
  }, [fallbackServices, dynamicServices])

  useEffect(() => {
    const raw = localStorage.getItem('auth_user')
    if (raw) {
      try { setUser(JSON.parse(raw)) } catch { setUser(null) }
    }

    const onAuth = () => {
      const r = localStorage.getItem('auth_user')
      if (r) setUser(JSON.parse(r))
      else setUser(null)
    }
    window.addEventListener('authChanged', onAuth)
    window.addEventListener('storage', onAuth)
    return () => {
      window.removeEventListener('authChanged', onAuth)
      window.removeEventListener('storage', onAuth)
    }
  }, [])

  useEffect(() => {
    let mounted = true
    async function loadServices() {
      try {
        const resp = await servicesApi.getAll()
        if (!mounted || !resp.services) return
        const mapped = resp.services
          .filter((svc) => svc?.id && svc?.name)
          .map((svc) => ({ id: svc.id, label: svc.name }))
        setDynamicServices(mapped)
      } catch (err) {
        console.warn('Service search fallback to static list', err)
      }
    }
    loadServices()
    return () => { mounted = false }
  }, [])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const term = searchQuery.trim().toLowerCase()
    if (!term) return
    const exact = searchableServices.find((svc) => svc.label.toLowerCase() === term)
    const partial = exact || searchableServices.find((svc) => svc.label.toLowerCase().includes(term))
    if (partial) {
      window.location.href = `/services/${partial.id}?serviceName=${encodeURIComponent(partial.label)}`
    } else {
      alert('Service not found')
    }
  }
  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo */}
          <a href="/" className="flex items-center" aria-label="Nivaro home">
            <div className="flex-shrink-0">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Nivaro
              </h1>
              <p className="text-xs text-gray-500 -mt-1">Premium Home Services</p>
            </div>
          </a>

          {/* Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <form onSubmit={handleSearch} className="flex items-center bg-gray-50 rounded-full px-4 py-2 border border-transparent focus-within:border-blue-200 focus-within:bg-white transition-colors">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="search"
                placeholder="Search services"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="ml-2 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                aria-label="Search services"
              />
              <Button type="submit" size="sm" className="ml-3 rounded-full px-4">
                Find
              </Button>
            </form>

            <Button
              variant="ghost"
              className="text-gray-700 hover:text-blue-600 transition-colors"
              onClick={() => {
                if (typeof window === 'undefined') return
                if (window.location.pathname === '/') {
                  const section = document.getElementById('how-it-works')
                  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' })
                } else {
                  window.location.href = '/#how-it-works'
                }
              }}
            >
              How It Works
            </Button>
            
            <Button variant="ghost" className="text-gray-700 hover:text-blue-600 transition-colors flex items-center">
              <Wrench className="w-4 h-4 mr-2" />
              Join as Helper
            </Button>
            
            <Button
              variant="ghost"
              className="text-gray-700 hover:text-blue-600 transition-colors flex items-center"
              onClick={() => { window.location.href = '/blog' }}
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Blog
            </Button>
            
            <Button variant="ghost" className="text-gray-700 hover:text-blue-600 transition-colors">
              Support
            </Button>
          </div>

          {/* Location & User Actions */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 text-gray-600 bg-gray-50 rounded-full px-3 py-1">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">Mumbai, MH</span>
            </div>
            
            <Button variant="ghost" size="sm" className="hidden sm:flex">
              <Bell className="w-4 h-4" />
            </Button>
            
            {!user ? (
              <Button variant="outline" size="sm" className="hidden sm:flex" onClick={() => { window.location.href = '/login' }}>
                <User className="w-4 h-4 mr-2" />
                Login
              </Button>
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button title="Open profile" className="w-8 h-8 rounded-full overflow-hidden border-2 border-white shadow-sm">
                      {typeof window !== 'undefined' && localStorage.getItem('profile_photo') ? (
                        <img src={localStorage.getItem('profile_photo') as string} alt="profile" className="w-8 h-8 object-cover" />
                      ) : (
                        <div className="w-8 h-8 bg-blue-600 text-white flex items-center justify-center text-sm font-medium">{(user.name || user.email || 'U').split(' ').map((s:any)=>s[0]).slice(0,2).join('').toUpperCase()}</div>
                      )}
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem onSelect={() => { window.location.href = '/profile' }}>Profile</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => {
                      // logout: clear auth and redirect to login
                      localStorage.removeItem('auth_token')
                      localStorage.removeItem('auth_user')
                      // keep profile photo if you want; usually clear it
                      // localStorage.removeItem('profile_photo')
                      window.dispatchEvent(new Event('authChanged'))
                      window.location.href = '/login'
                    }}>
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
            
            <Button className="md:hidden" variant="ghost" size="sm">
              <Menu className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}