import { createServerSupabaseClient } from '@/lib/server'
import { checkLicenseStatus, getLicenseMessage } from '@/lib/license'
import { ShieldAlert } from 'lucide-react'
import type { License } from '@/types'

export default async function LicenseExpiredPage() {
  const supabase = await createServerSupabaseClient()
  const { data: licenseData } = await supabase.from('license').select('*').single()
  let message = 'Your software subscription has expired. Please contact your software provider to restore access.'
  if (licenseData) { const result = checkLicenseStatus(licenseData as License); message = getLicenseMessage(result) }

  return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: 'var(--charcoal)' }}>
      <div className="max-w-md w-full px-4 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
          <ShieldAlert size={36} style={{ color: '#f87171' }} />
        </div>
        <h1 className="text-2xl font-semibold mb-3" style={{ color: '#e8e4d9' }}>Subscription Required</h1>
        <p className="text-sm leading-relaxed mb-8" style={{ color: '#8a8070' }}>{message}</p>
        <div className="card text-left">
          <p className="text-sm font-medium mb-2" style={{ color: '#e8e4d9' }}>Contact your provider</p>
          <p className="text-sm" style={{ color: '#6b6454' }}>To renew your subscription and restore full access, please reach out to your software provider.</p>
        </div>
      </div>
    </div>
  )
}
