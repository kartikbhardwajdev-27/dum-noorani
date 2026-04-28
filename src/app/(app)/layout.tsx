import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/server'
import { checkLicenseStatus } from '@/lib/license'
import Sidebar from '@/components/layout/Sidebar'
import LicenseBanner from '@/components/layout/LicenseBanner'
import type { License } from '@/types'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: licenseData } = await supabase.from('license').select('*').single()
  const licenseResult = licenseData ? checkLicenseStatus(licenseData as License) : null

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        {licenseResult && <LicenseBanner result={licenseResult} />}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}
