'use client'
import { useState, useMemo } from 'react'
import { createClient } from '@/lib/client'
import { Plus, Search, X, Loader2, ChevronDown } from 'lucide-react'
import type { Booking, RestaurantTable, TimeSlot, BookingStatus } from '@/types'

const STATUS_OPTIONS: BookingStatus[] = ['confirmed','seated','completed','cancelled','no_show']
const emptyForm = { guest_name:'', guest_phone:'', guest_email:'', party_size:2, booking_date:new Date().toISOString().split('T')[0], booking_time:'19:00', table_id:'', time_slot_id:'', special_requests:'', notes:'', source:'phone' as const, status:'confirmed' as BookingStatus }

export default function BookingsList({ initialBookings, tables, timeSlots }: { initialBookings: Booking[], tables: RestaurantTable[], timeSlots: TimeSlot[] }) {
  const [bookings, setBookings] = useState(initialBookings)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<BookingStatus|'all'>('all')
  const [showForm, setShowForm] = useState(false)
  const [editBooking, setEditBooking] = useState<Booking|null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const filtered = useMemo(() => bookings.filter(b => {
    const ms = b.guest_name.toLowerCase().includes(search.toLowerCase()) || b.guest_phone.includes(search)
    const mst = statusFilter === 'all' || b.status === statusFilter
    return ms && mst
  }), [bookings, search, statusFilter])

  function openCreate() { setForm(emptyForm); setEditBooking(null); setShowForm(true) }
  function openEdit(b: Booking) {
    setForm({ guest_name:b.guest_name, guest_phone:b.guest_phone, guest_email:b.guest_email||'', party_size:b.party_size, booking_date:b.booking_date, booking_time:b.booking_time, table_id:b.table_id||'', time_slot_id:b.time_slot_id||'', special_requests:b.special_requests||'', notes:b.notes||'', source:b.source as any, status:b.status })
    setEditBooking(b); setShowForm(true)
  }

  async function handleSave() {
    setSaving(true)
    const payload = { ...form, table_id:form.table_id||null, time_slot_id:form.time_slot_id||null, guest_email:form.guest_email||null, special_requests:form.special_requests||null, notes:form.notes||null, updated_at:new Date().toISOString() }
    if (editBooking) {
      const { data } = await supabase.from('bookings').update(payload).eq('id', editBooking.id).select('*, table:tables(table_number,capacity), time_slot:time_slots(name)').single()
      if (data) setBookings(p => p.map(b => b.id === editBooking.id ? data as Booking : b))
    } else {
      const { data } = await supabase.from('bookings').insert(payload).select('*, table:tables(table_number,capacity), time_slot:time_slots(name)').single()
      if (data) setBookings(p => [data as Booking, ...p])
    }
    setSaving(false); setShowForm(false)
  }

  async function updateStatus(id: string, status: BookingStatus) {
    await supabase.from('bookings').update({ status, updated_at:new Date().toISOString() }).eq('id', id)
    setBookings(p => p.map(b => b.id === id ? { ...b, status } : b))
  }

  const F = (k: keyof typeof form, v: any) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color:'#6b6454' }} />
          <input className="input pl-8" placeholder="Search by name or phone…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="relative">
          <select className="select pr-8 appearance-none" value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}>
            <option value="all">All statuses</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:'#6b6454' }} />
        </div>
        <button onClick={openCreate} className="btn-gold"><Plus size={16} /> New Booking</button>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Guest','Date & Time','Party','Table','Status','Source','Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{ color:'#6b6454' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={7} className="px-4 py-10 text-center text-sm" style={{ color:'#6b6454' }}>No bookings found.</td></tr>
              : filtered.map(b => (
                <tr key={b.id} className="table-row" onClick={() => openEdit(b)}>
                  <td className="px-4 py-3"><p className="font-medium" style={{ color:'#e8e4d9' }}>{b.guest_name}</p><p className="text-xs" style={{ color:'#6b6454' }}>{b.guest_phone}</p></td>
                  <td className="px-4 py-3" style={{ color:'#8a8070' }}><p>{b.booking_date}</p><p className="text-xs">{b.booking_time?.slice(0,5)}</p></td>
                  <td className="px-4 py-3" style={{ color:'#8a8070' }}>{b.party_size} pax</td>
                  <td className="px-4 py-3" style={{ color:'#8a8070' }}>{(b as any).table ? `Table ${(b as any).table.table_number}` : '—'}</td>
                  <td className="px-4 py-3"><span className={`badge-${b.status}`}>{b.status.replace('_',' ')}</span></td>
                  <td className="px-4 py-3 capitalize" style={{ color:'#8a8070' }}>{b.source.replace('_',' ')}</td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    <select className="select text-xs py-1 px-2 w-32" value={b.status} onChange={e => updateStatus(b.id, e.target.value as BookingStatus)}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                    </select>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ background:'rgba(0,0,0,0.75)' }}>
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ background:'#252218' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold" style={{ color:'#e8e4d9' }}>{editBooking ? 'Edit Booking' : 'New Booking'}</h3>
              <button onClick={() => setShowForm(false)} className="btn-ghost p-1.5"><X size={16} /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Guest Name *</label><input className="input" value={form.guest_name} onChange={e => F('guest_name',e.target.value)} placeholder="Full name" /></div>
                <div><label className="label">Phone *</label><input className="input" value={form.guest_phone} onChange={e => F('guest_phone',e.target.value)} placeholder="+91 98765 43210" /></div>
              </div>
              <div><label className="label">Email</label><input className="input" type="email" value={form.guest_email} onChange={e => F('guest_email',e.target.value)} placeholder="Optional" /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="label">Party Size *</label><input className="input" type="number" min={1} max={20} value={form.party_size} onChange={e => F('party_size',+e.target.value)} /></div>
                <div><label className="label">Date *</label><input className="input" type="date" value={form.booking_date} onChange={e => F('booking_date',e.target.value)} /></div>
                <div><label className="label">Time *</label><input className="input" type="time" value={form.booking_time} onChange={e => F('booking_time',e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Assign Table</label>
                  <select className="select" value={form.table_id} onChange={e => F('table_id',e.target.value)}>
                    <option value="">— Auto assign —</option>
                    {tables.map(t => <option key={t.id} value={t.id}>Table {t.table_number} ({t.capacity} seats)</option>)}
                  </select>
                </div>
                <div><label className="label">Time Slot</label>
                  <select className="select" value={form.time_slot_id} onChange={e => F('time_slot_id',e.target.value)}>
                    <option value="">— None —</option>
                    {timeSlots.map(ts => <option key={ts.id} value={ts.id}>{ts.name} ({ts.start_time.slice(0,5)}–{ts.end_time.slice(0,5)})</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Source</label>
                  <select className="select" value={form.source} onChange={e => F('source',e.target.value)}>
                    <option value="phone">Phone</option><option value="walk_in">Walk-in</option><option value="online">Online</option>
                  </select>
                </div>
                <div><label className="label">Status</label>
                  <select className="select" value={form.status} onChange={e => F('status',e.target.value as BookingStatus)}>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                  </select>
                </div>
              </div>
              <div><label className="label">Special Requests</label><textarea className="input h-16 resize-none" value={form.special_requests} onChange={e => F('special_requests',e.target.value)} placeholder="Dietary needs, occasion…" /></div>
              <div><label className="label">Internal Notes</label><textarea className="input h-16 resize-none" value={form.notes} onChange={e => F('notes',e.target.value)} placeholder="Staff-only notes…" /></div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.guest_name || !form.guest_phone} className="btn-gold flex-1 justify-center disabled:opacity-50">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Saving…</> : editBooking ? 'Save Changes' : 'Create Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
