import { createServerSupabaseClient } from '@/lib/server'
import { TableProperties, CalendarDays, Users, TrendingUp } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const today = new Date().toISOString().split('T')[0]

  const [tablesRes, bookingsTodayRes, bookingsUpcomingRes, waitlistRes, recentRes] = await Promise.all([
    supabase.from('tables').select('status'),
    supabase.from('bookings').select('id').eq('booking_date', today).neq('status', 'cancelled'),
    supabase.from('bookings').select('id').gt('booking_date', today).eq('status', 'confirmed'),
    supabase.from('waitlist').select('id').eq('status', 'waiting'),
    supabase.from('bookings').select('*, table:tables(table_number)').order('created_at', { ascending: false }).limit(6),
  ])

  const tables = tablesRes.data || []
  const stats = {
    total: tables.length,
    available: tables.filter(t => t.status === 'available').length,
    occupied: tables.filter(t => t.status === 'occupied').length,
    reserved: tables.filter(t => t.status === 'reserved').length,
    todayBookings: bookingsTodayRes.data?.length || 0,
    upcoming: bookingsUpcomingRes.data?.length || 0,
  }

  const dateLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">{dateLabel}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Available Tables', value: stats.available, sub: `of ${stats.total} total`, color: '#34d399', Icon: TableProperties, bg: 'rgba(52,211,153,0.1)' },
          { label: 'Occupied',         value: stats.occupied,  sub: 'tables in use now',       color: '#fb7185', Icon: Users,            bg: 'rgba(251,113,133,0.1)' },
          { label: "Today's Bookings", value: stats.todayBookings, sub: 'reservations today',  color: 'var(--gold)', Icon: CalendarDays,  bg: 'rgba(201,168,76,0.1)' },
          { label: 'Upcoming',         value: stats.upcoming,  sub: 'future reservations',     color: '#7dd3fc', Icon: TrendingUp,       bg: 'rgba(147,197,253,0.1)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <span className="stat-label">{s.label}</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: s.bg }}>
                <s.Icon size={16} style={{ color: s.color }} />
              </div>
            </div>
            <span className="stat-value" style={{ color: s.color }}>{s.value}</span>
            <span className="text-xs mt-1" style={{ color: '#6b6454' }}>{s.sub}</span>
          </div>
        ))}
      </div>

      {/* Occupancy bar */}
      <div className="card">
        <h2 className="text-sm font-medium mb-3" style={{ color: '#e8e4d9' }}>Table Occupancy</h2>
        <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
          <div className="bg-emerald-500 rounded-l-full transition-all" style={{ width: `${stats.total ? (stats.available/stats.total)*100 : 0}%` }} />
          <div className="bg-rose-500 transition-all" style={{ width: `${stats.total ? (stats.occupied/stats.total)*100 : 0}%` }} />
          <div className="transition-all rounded-r-full" style={{ width: `${stats.total ? (stats.reserved/stats.total)*100 : 0}%`, background: 'var(--gold)' }} />
        </div>
        <div className="flex gap-5 mt-3 text-xs" style={{ color: '#8a8070' }}>
          <span className="flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />Available ({stats.available})</span>
          <span className="flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-rose-500" />Occupied ({stats.occupied})</span>
          <span className="flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full" style={{ background: 'var(--gold)' }} />Reserved ({stats.reserved})</span>
        </div>
      </div>

      {/* Recent bookings */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium" style={{ color: '#e8e4d9' }}>Recent Bookings</h2>
          <a href="/bookings" className="text-xs" style={{ color: 'var(--gold)' }}>View all →</a>
        </div>
        {recentRes.data && recentRes.data.length > 0 ? (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Guest', 'Date', 'Time', 'Table', 'Status'].map(h => (
                  <th key={h} className="text-left pb-2 text-xs font-medium" style={{ color: '#6b6454' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentRes.data.map((b: any) => (
                <tr key={b.id} className="table-row">
                  <td className="py-2.5 pr-4 font-medium" style={{ color: '#e8e4d9' }}>{b.guest_name} <span className="text-xs font-normal" style={{ color: '#6b6454' }}>({b.party_size})</span></td>
                  <td className="py-2.5 pr-4" style={{ color: '#8a8070' }}>{b.booking_date}</td>
                  <td className="py-2.5 pr-4" style={{ color: '#8a8070' }}>{b.booking_time?.slice(0,5)}</td>
                  <td className="py-2.5 pr-4" style={{ color: '#8a8070' }}>{b.table ? `T${b.table.table_number}` : '—'}</td>
                  <td className="py-2.5"><span className={`badge-${b.status}`}>{b.status.replace('_',' ')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm py-4 text-center" style={{ color: '#6b6454' }}>No bookings yet.</p>
        )}
      </div>
    </div>
  )
}
