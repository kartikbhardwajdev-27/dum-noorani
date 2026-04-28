export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'inactive'
export type TableLocation = 'main' | 'outdoor' | 'private' | 'bar'
export type BookingStatus = 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show'
export type BookingSource = 'walk_in' | 'phone' | 'online'
export type WaitlistStatus = 'waiting' | 'notified' | 'confirmed' | 'cancelled'
export type LicensePlan = 'monthly' | 'yearly'

export interface RestaurantTable {
  id: string; table_number: number; capacity: number
  location: TableLocation; status: TableStatus; notes: string | null; created_at: string
}
export interface TimeSlot {
  id: string; name: string; start_time: string; end_time: string
  days_active: string[]; is_active: boolean; created_at: string
}
export interface Booking {
  id: string; table_id: string | null; time_slot_id: string | null
  guest_name: string; guest_phone: string; guest_email: string | null
  party_size: number; booking_date: string; booking_time: string
  end_time: string | null; status: BookingStatus; special_requests: string | null
  notes: string | null; source: BookingSource; created_at: string; updated_at: string
  table?: RestaurantTable; time_slot?: TimeSlot
}
export interface Waitlist {
  id: string; guest_name: string; guest_phone: string; party_size: number
  booking_date: string; preferred_time: string | null; status: WaitlistStatus
  notes: string | null; created_at: string
}
export interface License {
  id: string; client_name: string; license_key: string; plan: LicensePlan
  expiry_date: string; grace_period_days: number; is_active: boolean
  notes: string | null; created_at: string; updated_at: string
}
export type LicenseState = 'active' | 'grace' | 'expired' | 'inactive'
export interface LicenseCheckResult {
  state: LicenseState; daysRemaining: number; graceEndsIn: number
  expiryDate: string; clientName: string
}
export interface DashboardStats {
  totalTables: number; availableTables: number; occupiedTables: number
  reservedTables: number; todayBookings: number; upcomingBookings: number; waitlistCount: number
}
