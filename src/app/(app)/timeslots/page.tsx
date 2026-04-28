'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/client'
import { Plus, X, Clock, Loader2, Trash2 } from 'lucide-react'
import type { TimeSlot } from '@/types'

const DAYS = ['mon','tue','wed','thu','fri','sat','sun']
const DAY_LABELS: Record<string,string> = { mon:'Mon',tue:'Tue',wed:'Wed',thu:'Thu',fri:'Fri',sat:'Sat',sun:'Sun' }
const emptyForm = { name:'', start_time:'12:00', end_time:'15:00', days_active:DAYS, is_active:true }

export default function TimeSlotsPage() {
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.from('time_slots').select('*').order('start_time').then(({ data }) => { if (data) setSlots(data as TimeSlot[]); setLoading(false) })
  }, [])

  function toggleDay(day: string) { setForm(f => ({ ...f, days_active: f.days_active.includes(day) ? f.days_active.filter(d => d !== day) : [...f.days_active, day] })) }

  async function handleSave() {
    setSaving(true)
    const { data } = await supabase.from('time_slots').insert(form).select().single()
    if (data) setSlots(p => [...p, data as TimeSlot])
    setSaving(false); setShowForm(false); setForm(emptyForm)
  }

  async function toggleActive(slot: TimeSlot) {
    await supabase.from('time_slots').update({ is_active:!slot.is_active }).eq('id', slot.id)
    setSlots(p => p.map(s => s.id === slot.id ? { ...s, is_active:!s.is_active } : s))
  }

  async function deleteSlot(id: string) {
    if (!confirm('Delete this time slot?')) return
    await supabase.from('time_slots').delete().eq('id', id)
    setSlots(p => p.filter(s => s.id !== id))
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between">
        <div><h1 className="page-title">Time Slots</h1><p className="page-subtitle">Define your service periods — lunch, dinner, brunch, etc.</p></div>
        <button onClick={() => setShowForm(true)} className="btn-gold"><Plus size={16} /> Add Slot</button>
      </div>

      {loading ? <div className="flex justify-center py-12"><Loader2 size={20} className="animate-spin" style={{ color:'var(--gold)' }} /></div> : (
        <div className="space-y-3">
          {slots.map(slot => (
            <div key={slot.id} className="card flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg flex-shrink-0" style={{ background:'rgba(201,168,76,0.1)' }}>
                <Clock size={18} style={{ color:'var(--gold)' }} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium" style={{ color:'#e8e4d9' }}>{slot.name}</p>
                  {!slot.is_active && <span className="badge-inactive">Inactive</span>}
                </div>
                <p className="text-sm mt-0.5" style={{ color:'#8a8070' }}>{slot.start_time.slice(0,5)} – {slot.end_time.slice(0,5)}</p>
                <div className="flex gap-1 mt-1.5">
                  {DAYS.map(d => (
                    <span key={d} className="text-xs px-1.5 py-0.5 rounded"
                      style={{ background: slot.days_active.includes(d) ? 'rgba(201,168,76,0.12)' : 'rgba(255,255,255,0.04)', color: slot.days_active.includes(d) ? 'var(--gold)' : '#6b6454' }}>
                      {DAY_LABELS[d]}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggleActive(slot)} className={slot.is_active ? 'btn-ghost text-xs px-3 py-1.5' : 'btn-gold text-xs px-3 py-1.5'}>{slot.is_active ? 'Deactivate' : 'Activate'}</button>
                <button onClick={() => deleteSlot(slot.id)} className="btn-danger p-2"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
          {slots.length === 0 && <div className="card text-center py-10" style={{ color:'#6b6454' }}>No time slots yet. Add your first one.</div>}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ background:'rgba(0,0,0,0.75)' }}>
          <div className="card w-full max-w-md" style={{ background:'#252218' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold" style={{ color:'#e8e4d9' }}>New Time Slot</h3>
              <button onClick={() => setShowForm(false)} className="btn-ghost p-1.5"><X size={16} /></button>
            </div>
            <div className="space-y-4">
              <div><label className="label">Slot Name *</label><input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name:e.target.value }))} placeholder="e.g. Lunch, Dinner, Brunch" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Start Time *</label><input className="input" type="time" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time:e.target.value }))} /></div>
                <div><label className="label">End Time *</label><input className="input" type="time" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time:e.target.value }))} /></div>
              </div>
              <div>
                <label className="label">Active Days</label>
                <div className="flex gap-2 flex-wrap">
                  {DAYS.map(d => (
                    <button key={d} onClick={() => toggleDay(d)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${form.days_active.includes(d) ? 'border-[var(--gold)] text-[var(--gold)] bg-[rgba(201,168,76,0.08)]' : 'border-[var(--border)] text-[#6b6454]'}`}>
                      {DAY_LABELS[d]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.name} className="btn-gold flex-1 justify-center disabled:opacity-50">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Saving…</> : 'Create Slot'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
