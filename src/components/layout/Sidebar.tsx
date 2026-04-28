'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, TableProperties, CalendarDays, Clock, Users, BarChart3, LogOut, UtensilsCrossed } from 'lucide-react'
import { createClient } from '@/lib/client'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tables',    label: 'Table Map', icon: TableProperties },
  { href: '/bookings',  label: 'Bookings',  icon: CalendarDays },
  { href: '/timeslots', label: 'Time Slots',icon: Clock },
  { href: '/waitlist',  label: 'Waitlist',  icon: Users },
  { href: '/reports',   label: 'Reports',   icon: BarChart3 },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <aside className="flex h-screen w-60 flex-col border-r" style={{ background: '#1A1814', borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-3 px-4 py-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: 'rgba(201,168,76,0.15)' }}>
          <UtensilsCrossed size={18} style={{ color: 'var(--gold)' }} />
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: '#e8e4d9' }}>Dum Noorani</p>
          <p className="text-xs" style={{ color: '#6b6454' }}>Table Manager</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link key={href} href={href} className={`nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={17} />{label}
            </Link>
          )
        })}
      </nav>
      <div className="px-3 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
        <button onClick={handleSignOut} className="nav-item w-full text-left">
          <LogOut size={17} />Sign Out
        </button>
      </div>
    </aside>
  )
}
