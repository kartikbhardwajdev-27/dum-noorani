'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { ShieldCheck, ShieldAlert, ShieldX, RotateCcw, Power, Loader2, Calendar } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_CLIENT_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_CLIENT_SUPABASE_SERVICE_KEY!
)

interface License { id:string; client_name:string; plan:string; expiry_date:string; grace_period_days:number; is_active:boolean }

function getDaysRemaining(d: string) {
  const today = new Date(); today.setHours(0,0,0,0)
  const exp = new Date(d); exp.setHours(0,0,0,0)
  return Math.floor((exp.getTime()-today.getTime())/(1000*60*60*24))
}

export default function MasterPanel() {
  const [license, setLicense] = useState<License|null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newExpiry, setNewExpiry] = useState('')
  const [newPlan, setNewPlan] = useState('monthly')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.from('license').select('*').single().then(({ data }) => {
      if (data) { setLicense(data as License); setNewExpiry(data.expiry_date); setNewPlan(data.plan) }
      setLoading(false)
    })
  }, [])

  async function renewLicense() {
    if (!license||!newExpiry) return
    setSaving(true)
    const { data } = await supabase.from('license').update({ expiry_date:newExpiry, plan:newPlan, is_active:true, updated_at:new Date().toISOString() }).eq('id',license.id).select().single()
    if (data) { setLicense(data as License); setMsg('✓ License renewed and activated.') }
    setSaving(false)
  }

  async function toggleActive() {
    if (!license) return
    setSaving(true)
    const { data } = await supabase.from('license').update({ is_active:!license.is_active, updated_at:new Date().toISOString() }).eq('id',license.id).select().single()
    if (data) { setLicense(data as License); setMsg(data.is_active ? '✓ License activated.' : '⚠ License deactivated. Client is now blocked.') }
    setSaving(false)
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-950"><Loader2 size={24} className="animate-spin text-amber-500" /></div>
  if (!license) return <div className="flex min-h-screen items-center justify-center bg-gray-950 text-red-400">No license record found.</div>

  const days = getDaysRemaining(license.expiry_date)
  const isExpired = days <= 0
  const inGrace = isExpired && Math.abs(days) <= license.grace_period_days
  const statusLabel = !license.is_active ? 'DEACTIVATED' : isExpired&&!inGrace ? 'EXPIRED' : inGrace ? 'GRACE PERIOD' : days<=7 ? 'EXPIRING SOON' : 'ACTIVE'
  const statusColor = !license.is_active||isExpired&&!inGrace ? 'text-red-400' : inGrace ? 'text-amber-400' : days<=7 ? 'text-orange-400' : 'text-emerald-400'

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-8">
      <div className="max-w-xl mx-auto space-y-6">
        <div><h1 className="text-2xl font-bold text-white">DN Master Panel</h1><p className="text-sm text-gray-500 mt-1">License control · Private vendor use only</p></div>
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-gray-400">Client</p><p className="text-lg font-semibold text-white">{license.client_name}</p></div>
            <div className={`flex items-center gap-2 font-semibold ${statusColor}`}>
              {!license.is_active||isExpired&&!inGrace ? <ShieldX size={20}/> : inGrace ? <ShieldAlert size={20}/> : <ShieldCheck size={20}/>}
              {statusLabel}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div className="rounded-lg bg-gray-800 p-3"><p className="text-gray-500 text-xs mb-1">Plan</p><p className="font-medium capitalize text-white">{license.plan}</p></div>
            <div className="rounded-lg bg-gray-800 p-3"><p className="text-gray-500 text-xs mb-1">Expiry Date</p><p className="font-medium text-white">{license.expiry_date}</p></div>
            <div className="rounded-lg bg-gray-800 p-3"><p className="text-gray-500 text-xs mb-1">Days Left</p><p className={`font-bold text-lg ${days>7?'text-emerald-400':days>0?'text-amber-400':'text-red-400'}`}>{days>0?days:`${Math.abs(days)} overdue`}</p></div>
          </div>
          {inGrace && <div className="rounded-lg bg-amber-950/40 border border-amber-800/40 p-3 text-sm text-amber-300">⚠ In grace period — {license.grace_period_days-Math.abs(days)} days left before hard block.</div>}
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 space-y-4">
          <h2 className="font-semibold text-white flex items-center gap-2"><RotateCcw size={16}/> Renew / Update License</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-gray-400 mb-1.5">New Expiry Date</label><input type="date" value={newExpiry} onChange={e=>setNewExpiry(e.target.value)} className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-white outline-none focus:border-amber-600" /></div>
            <div><label className="block text-xs text-gray-400 mb-1.5">Plan</label><select value={newPlan} onChange={e=>setNewPlan(e.target.value)} className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-white outline-none focus:border-amber-600"><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></div>
          </div>
          <button onClick={renewLicense} disabled={saving} className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-black font-semibold py-2.5 text-sm transition-all disabled:opacity-50">
            {saving?<Loader2 size={15} className="animate-spin"/>:<Calendar size={15}/>} Renew License
          </button>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 space-y-4">
          <h2 className="font-semibold text-white flex items-center gap-2"><Power size={16}/> Manual Override</h2>
          <p className="text-sm text-gray-400">{license.is_active ? 'Software is active. Deactivating blocks the client immediately.' : 'Software is DEACTIVATED. Client sees a "Subscription Required" screen.'}</p>
          <button onClick={toggleActive} disabled={saving} className={`w-full flex items-center justify-center gap-2 rounded-lg font-semibold py-2.5 text-sm transition-all disabled:opacity-50 ${license.is_active ? 'bg-red-950/60 border border-red-800/60 text-red-400 hover:bg-red-900/60' : 'bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 hover:bg-emerald-900/60'}`}>
            {saving?<Loader2 size={15} className="animate-spin"/>:<Power size={15}/>}
            {license.is_active ? 'Deactivate (Block Client)' : 'Activate (Restore Access)'}
          </button>
        </div>
        {msg && <div className="rounded-lg bg-gray-800 border border-gray-700 px-4 py-3 text-sm text-gray-300">{msg}</div>}
      </div>
    </div>
  )
}
