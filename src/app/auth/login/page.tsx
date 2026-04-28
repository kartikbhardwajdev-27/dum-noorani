'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/client'
import { UtensilsCrossed, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    console.log('LOGIN RESULT:', { data, error })
    if (error) { setError('Invalid email or password. Please try again.'); setLoading(false) }
    else { router.push('/dashboard'); router.refresh() }
  }

  return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: 'var(--charcoal)' }}>
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `radial-gradient(circle at 20% 50%, rgba(201,168,76,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(201,168,76,0.05) 0%, transparent 40%)` }} />
      <div className="relative w-full max-w-sm px-4">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: 'rgba(201,168,76,0.12)', border: '1px solid var(--border)' }}>
            <UtensilsCrossed size={28} style={{ color: 'var(--gold)' }} />
          </div>
          <h1 className="text-2xl font-semibold" style={{ color: '#e8e4d9' }}>Dum Noorani</h1>
          <p className="mt-1 text-sm" style={{ color: '#6b6454' }}>Table Management System</p>
        </div>
        <div className="card">
          <h2 className="mb-6 text-lg font-medium" style={{ color: '#e8e4d9' }}>Admin Login</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" placeholder="admin@dumnoorani.com" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
            </div>
            {error && <p className="rounded-lg px-3 py-2 text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>{error}</p>}
            <button type="submit" disabled={loading} className="btn-gold w-full justify-center mt-2">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : 'Sign In'}
            </button>
          </form>
        </div>
        <p className="mt-6 text-center text-xs" style={{ color: '#3d3830' }}>Dum Noorani · DN Table Manager</p>
      </div>
    </div>
  )
}
