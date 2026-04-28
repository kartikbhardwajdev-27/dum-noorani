'use client'
import { useState } from 'react'
import { createClient } from '@/lib/client'
import { Users, X, Check } from 'lucide-react'
import type { RestaurantTable, TableStatus, TableLocation } from '@/types'

const STATUS_COLORS: Record<TableStatus, string> = {
  available: 'border-emerald-700 bg-emerald-950/40 hover:bg-emerald-950/70',
  occupied:  'border-rose-700 bg-rose-950/40 hover:bg-rose-950/70',
  reserved:  'border-amber-700 bg-amber-950/40 hover:bg-amber-950/70',
  cleaning:  'border-blue-700 bg-blue-950/40 hover:bg-blue-950/70',
  inactive:  'border-stone-700 bg-stone-900/40',
}
const STATUS_DOT: Record<TableStatus, string> = {
  available: 'bg-emerald-400', occupied: 'bg-rose-400', reserved: 'bg-amber-400', cleaning: 'bg-blue-400', inactive: 'bg-stone-600',
}
const STATUSES: TableStatus[] = ['available','occupied','reserved','cleaning','inactive']
const LOCATIONS: TableLocation[] = ['main','outdoor','private','bar']
const LOCATION_LABELS: Record<TableLocation, string> = { main: 'Main Hall', outdoor: 'Outdoor', private: 'Private Dining', bar: 'Bar Area' }

export default function TableMap({ tables: init }: { tables: RestaurantTable[] }) {
  const [tables, setTables] = useState(init)
  const [selected, setSelected] = useState<RestaurantTable | null>(null)
  const [updating, setUpdating] = useState(false)
  const supabase = createClient()

  async function updateStatus(tableId: string, status: TableStatus) {
    setUpdating(true)
    const { data } = await supabase.from('tables').update({ status }).eq('id', tableId).select().single()
    if (data) { setTables(p => p.map(t => t.id === tableId ? { ...t, status } : t)); setSelected(p => p?.id === tableId ? { ...p, status } : p) }
    setUpdating(false)
  }

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-5">
        {STATUSES.map(s => (
          <span key={s} className="flex items-center gap-2 text-sm" style={{ color: '#8a8070' }}>
            <span className={`w-2.5 h-2.5 rounded-full ${STATUS_DOT[s]}`} />
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </span>
        ))}
      </div>

      {LOCATIONS.map(loc => {
        const loc_tables = tables.filter(t => t.location === loc)
        if (!loc_tables.length) return null
        return (
          <div key={loc} className="card">
            <h2 className="text-sm font-medium mb-4" style={{ color: '#e8e4d9' }}>{LOCATION_LABELS[loc]}</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
              {loc_tables.map(table => (
                <button key={table.id} onClick={() => setSelected(table)}
                  className={`relative rounded-xl border p-3 text-center transition-all duration-200 ${STATUS_COLORS[table.status]} ${table.status === 'inactive' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                  <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${STATUS_DOT[table.status]}`} />
                  <p className="text-base font-bold mt-1" style={{ color: '#e8e4d9' }}>{table.table_number}</p>
                  <p className="text-xs mt-0.5 flex items-center justify-center gap-0.5" style={{ color: '#8a8070' }}><Users size={10} />{table.capacity}</p>
                </button>
              ))}
            </div>
          </div>
        )
      })}

      {selected && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="card w-full max-w-sm mx-4" style={{ background: '#252218' }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold" style={{ color: '#e8e4d9' }}>Table {selected.table_number}</h3>
                <p className="text-xs" style={{ color: '#6b6454' }}>{LOCATION_LABELS[selected.location]} · {selected.capacity} seats</p>
              </div>
              <button onClick={() => setSelected(null)} className="btn-ghost p-1.5"><X size={16} /></button>
            </div>
            <p className="text-xs font-medium mb-3" style={{ color: '#8a8070' }}>Change status to:</p>
            <div className="space-y-2">
              {STATUSES.map(status => (
                <button key={status} disabled={updating} onClick={() => updateStatus(selected.id, status)}
                  className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-all border ${selected.status === status ? 'border-[var(--gold)] bg-[rgba(201,168,76,0.08)]' : 'border-transparent hover:border-[var(--border)]'}`}
                  style={{ color: selected.status === status ? 'var(--gold)' : '#8a8070' }}>
                  <span className="flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${STATUS_DOT[status]}`} />{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                  {selected.status === status && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
