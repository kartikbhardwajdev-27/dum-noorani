'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/client'
import { Plus, X, Loader2, Users, Trash2, Bell } from 'lucide-react'
import type { Waitlist, WaitlistStatus } from '@/types'

const emptyForm = { guest_name:'', guest_phone:'', party_size:2, booking_date:new Date().toISOString().split('T')[0], preferred_time:'', notes:'' }

export default function WaitlistPage() {
  const [entries, setEntries] = useState<Waitlist[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.from('waitlist').select('*').order('created_at', { ascending:false }).then(({ data }) => { if (data) setEntries(data as Waitlist[]); setLoading(false) })
  }, [])

  async function handleSave() {
    setSaving(true)
    const { data } = await supabase.from('waitlist').insert({ ...form, preferred_time:form.preferred_time||null, notes:form.notes||null }).select().single()
    if (data) setEntries(p => [data as Waitlist, ...p])
    setSaving(false); setShowForm(false); setForm(emptyForm)
  }

  async function updateStatus(id: string, status: WaitlistStatus) {
    await supabase.from('waitlist').update({ status }).eq('id', id)
    setEntries(p => p.map(e => e.id === id ? { ...e, status } : e))
  }

  async function deleteEntry(id: string) {
    if (!confirm('Remove this waitlist entry?')) return
    await supabase.from('waitlist').delete().eq('id', id)
    setEntries(p => p.filter(e => e.id !== id))
  }

  const waiting = entries.filter(e => e.status === 'waiting')
  const others = entries.filter(e => e.status !== 'waiting')

  const statusColors: Record<WaitlistStatus,string> = { waiting:'badge-reserved', notified:'badge-confirmed', confirmed:'badge-completed', cancelled:'badge-cancelled' }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between">
        <div><h1 className="page-title">Waitlist</h1><p className="page-subtitle">Manage guests waiting for a table to open up.</p></div>
        <button onClick={() => setShowForm(true)} className="btn-gold"><Plus size={16} /> Add to Waitlist</button>
      </div>

      {loading ? <div className="flex justify-center py-12"><Loader2 size={20} className="animate-spin" style={{ color:'var(--gold)' }} /></div> : (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-medium mb-3 flex items-center gap-2" style={{ color:'#8a8070' }}>
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />Currently Waiting ({waiting.length})
            </p>
            <div className="space-y-2">
              {waiting.length === 0 && <div className="card text-center py-6 text-sm" style={{ color:'#6b6454' }}>No one waiting right now.</div>}
              {waiting.map(e => (
                <div key={e.id} className="card flex items-center gap-4 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg flex-shrink-0" style={{ background:'rgba(201,168,76,0.08)' }}>
                    <Users size={16} style={{ color:'var(--gold)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm" style={{ color:'#e8e4d9' }}>{e.guest_name}</p>
                    <p className="text-xs" style={{ color:'#6b6454' }}>{e.guest_phone} · {e.party_size} pax · {e.booking_date}{e.preferred_time && ` · ~${e.preferred_time.slice(0,5)}`}</p>
                  </div>
                  <span className={statusColors[e.status]}>{e.status}</span>
                  <div className="flex gap-2">
                    <button onClick={() => updateStatus(e.id,'notified')} className="btn-ghost text-xs px-2.5 py-1.5 gap-1"><Bell size={12} /> Notify</button>
                    <button onClick={() => deleteEntry(e.id)} className="btn-danger p-1.5"><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {others.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-3" style={{ color:'#6b6454' }}>Earlier Entries</p>
              <div className="space-y-2">
                {others.map(e => (
                  <div key={e.id} className="card flex items-center gap-4 py-3 opacity-60">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg flex-shrink-0" style={{ background:'rgba(201,168,76,0.05)' }}>
                      <Users size={16} style={{ color:'#6b6454' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm" style={{ color:'#e8e4d9' }}>{e.guest_name}</p>
                      <p className="text-xs" style={{ color:'#6b6454' }}>{e.guest_phone} · {e.party_size} pax</p>
                    </div>
                    <span className={statusColors[e.status]}>{e.status}</span>
                    {e.status === 'notified' && <button onClick={() => updateStatus(e.id,'confirmed')} className="btn-gold text-xs px-2.5 py-1.5">Confirm</button>}
                    <button onClick={() => deleteEntry(e.id)} className="btn-danger p-1.5"><Trash2 size={13} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ background:'rgba(0,0,0,0.75)' }}>
          <div className="card w-full max-w-md" style={{ background:'#252218' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold" style={{ color:'#e8e4d9' }}>Add to Waitlist</h3>
              <button onClick={() => setShowForm(false)} className="btn-ghost p-1.5"><X size={16} /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Guest Name *</label><input className="input" value={form.guest_name} onChange={e => setForm(f => ({ ...f, guest_name:e.target.value }))} placeholder="Full name" /></div>
                <div><label className="label">Phone *</label><input className="input" value={form.guest_phone} onChange={e => setForm(f => ({ ...f, guest_phone:e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="label">Party Size</label><input className="input" type="number" min={1} value={form.party_size} onChange={e => setForm(f => ({ ...f, party_size:+e.target.value }))} /></div>
                <div><label className="label">Date</label><input className="input" type="date" value={form.booking_date} onChange={e => setForm(f => ({ ...f, booking_date:e.target.value }))} /></div>
                <div><label className="label">Preferred Time</label><input className="input" type="time" value={form.preferred_time} onChange={e => setForm(f => ({ ...f, preferred_time:e.target.value }))} /></div>
              </div>
              <div><label className="label">Notes</label><input className="input" value={form.notes} onChange={e => setForm(f => ({ ...f, notes:e.target.value }))} placeholder="Any notes…" /></div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.guest_name || !form.guest_phone} className="btn-gold flex-1 justify-center disabled:opacity-50">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Saving…</> : 'Add to Waitlist'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
