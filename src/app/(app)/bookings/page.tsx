import { createServerSupabaseClient } from '@/lib/server'
import BookingsList from '@/components/bookings/BookingsList'
import type { Booking, RestaurantTable, TimeSlot } from '@/types'

export default async function BookingsPage() {
  const supabase = await createServerSupabaseClient()
  const [bookingsRes, tablesRes, timeSlotsRes] = await Promise.all([
    supabase.from('bookings').select('*, table:tables(table_number,capacity), time_slot:time_slots(name)').order('booking_date', { ascending:false }).order('booking_time', { ascending:true }).limit(100),
    supabase.from('tables').select('*').order('table_number'),
    supabase.from('time_slots').select('*').eq('is_active', true),
  ])
  return (
    <div className="space-y-6 max-w-7xl">
      <div><h1 className="page-title">Bookings</h1><p className="page-subtitle">Manage all reservations — create, edit, and track guest bookings.</p></div>
      <BookingsList initialBookings={(bookingsRes.data||[]) as Booking[]} tables={(tablesRes.data||[]) as RestaurantTable[]} timeSlots={(timeSlotsRes.data||[]) as TimeSlot[]} />
    </div>
  )
}
