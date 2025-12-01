import React, { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { authApi } from '../lib/api'
import { Eye, EyeOff } from 'lucide-react'

export default function Register({ onClose }: { onClose?: () => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<'helper'|'user'>('user')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await authApi.register({ name, email, password, role })
      const { token, user } = res
      localStorage.setItem('auth_token', token)
      localStorage.setItem('auth_user', JSON.stringify(user))
      window.dispatchEvent(new Event('authChanged'))
      onClose && onClose()
    } catch (err: any) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-lg w-full max-w-md p-6">
        <h2 className="text-2xl font-semibold mb-4">Create an account</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-600">Full name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} type="text" required />
          </div>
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

          <div className="space-y-1">
            <label className="text-sm text-gray-600">Account type</label>
            <div className="flex gap-3">
              <label className={`px-3 py-2 rounded border ${role==='user'? 'bg-blue-50 border-blue-300' : 'bg-white'}`}>
                <input type="radio" name="role" value="user" checked={role==='user'} onChange={() => setRole('user')} /> Seeker
              </label>
              <label className={`px-3 py-2 rounded border ${role==='helper'? 'bg-blue-50 border-blue-300' : 'bg-white'}`}>
                <input type="radio" name="role" value="helper" checked={role==='helper'} onChange={() => setRole('helper')} /> Helper
              </label>
            </div>
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}
          <div className="flex items-center justify-between">
            <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</Button>
            <Button variant="ghost" onClick={() => { window.location.href = '/login' }}>Sign in</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
