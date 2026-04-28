import { createServerSupabaseClient } from '@/lib/server'
import TableMap from '@/components/tables/TableMap'
import type { RestaurantTable } from '@/types'

export default async function TablesPage() {
  const supabase = await createServerSupabaseClient()
  const { data: tables } = await supabase.from('tables').select('*').order('table_number')
  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="page-title">Table Map</h1>
        <p className="page-subtitle">Real-time view of all tables. Click a table to update its status.</p>
      </div>
      <TableMap tables={(tables || []) as RestaurantTable[]} />
    </div>
  )
}
