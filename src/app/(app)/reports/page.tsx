import { createServerSupabaseClient } from '@/lib/server'

export default async function ReportsPage() {
  const supabase = await createServerSupabaseClient()
  const today = new Date()
  const from = new Date(today); from.setDate(today.getDate() - 30)
  const fromDate = from.toISOString().split('T')[0]

  const [bookingsRes, tablesRes] = await Promise.all([
    supabase.from('bookings').select('*').gte('booking_date', fromDate),
    supabase.from('tables').select('*'),
  ])
  const bookings = bookingsRes.data || []
  const tables = tablesRes.data || []

  const total = bookings.length
  const completed = bookings.filter(b => b.status === 'completed').length
  const cancelled = bookings.filter(b => b.status === 'cancelled').length
  const noShows = bookings.filter(b => b.status === 'no_show').length
  const totalGuests = bookings.filter(b => b.status !== 'cancelled').reduce((s,b) => s + b.party_size, 0)
  const conversionRate = total > 0 ? Math.round((completed/total)*100) : 0

  const bySource: Record<string,number> = {}
  bookings.forEach(b => { bySource[b.source] = (bySource[b.source]||0)+1 })

  const byHour: Record<number,number> = {}
  bookings.forEach(b => { const h = parseInt(b.booking_time?.split(':')[0]||'0'); byHour[h] = (byHour[h]||0)+1 })
  const peakHours = Object.entries(byHour).sort((a,b) => +b[1] - +a[1]).slice(0,5)

  const byTable: Record<string,number> = {}
  bookings.forEach(b => { if (b.table_id) byTable[b.table_id] = (byTable[b.table_id]||0)+1 })
  const topTables = Object.entries(byTable).sort((a,b) => +b[1] - +a[1]).slice(0,5)
    .map(([id,count]) => { const t = tables.find(t => t.id === id); return { label:`Table ${t?.table_number||'?'}`, count:+count } })

  return (
    <div className="space-y-6 max-w-5xl">
      <div><h1 className="page-title">Reports</h1><p className="page-subtitle">Last 30 days · {fromDate} to {today.toISOString().split('T')[0]}</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label:'Total Bookings', value:total,       sub:'last 30 days' },
          { label:'Completed',      value:completed,   sub:`${conversionRate}% rate` },
          { label:'Cancelled',      value:cancelled,   sub:'bookings lost' },
          { label:'Total Guests',   value:totalGuests, sub:'covers served' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <span className="stat-label">{s.label}</span>
            <span className="stat-value">{s.value}</span>
            <span className="text-xs mt-1" style={{ color:'#6b6454' }}>{s.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card">
          <h2 className="text-sm font-medium mb-4" style={{ color:'#e8e4d9' }}>Bookings by Source</h2>
          <div className="space-y-3">
            {Object.entries(bySource).map(([source,count]) => (
              <div key={source}>
                <div className="flex justify-between text-sm mb-1"><span className="capitalize" style={{ color:'#8a8070' }}>{source.replace('_',' ')}</span><span style={{ color:'#e8e4d9' }}>{count}</span></div>
                <div className="h-1.5 rounded-full" style={{ background:'var(--charcoal-light)' }}><div className="h-full rounded-full" style={{ width:`${total?(+count/total)*100:0}%`, background:'var(--gold)' }} /></div>
              </div>
            ))}
            {Object.keys(bySource).length === 0 && <p className="text-sm" style={{ color:'#6b6454' }}>No data yet.</p>}
          </div>
        </div>
        <div className="card">
          <h2 className="text-sm font-medium mb-4" style={{ color:'#e8e4d9' }}>Peak Hours</h2>
          <div className="space-y-3">
            {peakHours.map(([hour,count]) => (
              <div key={hour}>
                <div className="flex justify-between text-sm mb-1"><span style={{ color:'#8a8070' }}>{hour}:00 – {+hour+1}:00</span><span style={{ color:'#e8e4d9' }}>{count} bookings</span></div>
                <div className="h-1.5 rounded-full" style={{ background:'var(--charcoal-light)' }}><div className="h-full rounded-full" style={{ width:`${peakHours[0]?(+count/+peakHours[0][1])*100:0}%`, background:'#7dd3fc' }} /></div>
              </div>
            ))}
            {peakHours.length === 0 && <p className="text-sm" style={{ color:'#6b6454' }}>No data yet.</p>}
          </div>
        </div>
        <div className="card">
          <h2 className="text-sm font-medium mb-4" style={{ color:'#e8e4d9' }}>Most Booked Tables</h2>
          <div className="space-y-3">
            {topTables.map(t => (
              <div key={t.label}>
                <div className="flex justify-between text-sm mb-1"><span style={{ color:'#8a8070' }}>{t.label}</span><span style={{ color:'#e8e4d9' }}>{t.count} bookings</span></div>
                <div className="h-1.5 rounded-full" style={{ background:'var(--charcoal-light)' }}><div className="h-full rounded-full" style={{ width:`${topTables[0]?(t.count/topTables[0].count)*100:0}%`, background:'#a78bfa' }} /></div>
              </div>
            ))}
            {topTables.length === 0 && <p className="text-sm" style={{ color:'#6b6454' }}>No data yet.</p>}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-sm font-medium mb-4" style={{ color:'#e8e4d9' }}>Booking Status Breakdown</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(['confirmed','seated','completed','cancelled','no_show'] as const).map(status => {
            const count = bookings.filter(b => b.status === status).length
            return (
              <div key={status} className="rounded-lg p-3 text-center" style={{ background:'var(--charcoal-light)', border:'1px solid var(--border)' }}>
                <p className="text-xl font-bold" style={{ color:'#e8e4d9' }}>{count}</p>
                <span className={`badge-${status} mt-1 inline-block`}>{status.replace('_',' ')}</span>
              </div>
            )
          })}
        </div>
      </div>

      {noShows > 0 && (
        <div className="rounded-xl p-4 border" style={{ background:'rgba(251,146,60,0.06)', borderColor:'rgba(251,146,60,0.2)' }}>
          <p className="text-sm" style={{ color:'#fb923c' }}>⚠ {noShows} no-show{noShows>1?'s':''} in the last 30 days. Consider implementing a confirmation call policy.</p>
        </div>
      )}
    </div>
  )
}
