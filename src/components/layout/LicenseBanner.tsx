'use client'
import { AlertTriangle } from 'lucide-react'
import type { LicenseCheckResult } from '@/types'

export default function LicenseBanner({ result }: { result: LicenseCheckResult }) {
  if (result.state === 'active' && result.daysRemaining > 7) return null
  const isGrace = result.state === 'grace'
  const isSoon = result.state === 'active' && result.daysRemaining <= 7
  if (!isGrace && !isSoon) return null
  const message = isGrace
    ? `License expired — ${result.graceEndsIn} day${result.graceEndsIn === 1 ? '' : 's'} left in grace period. Please renew immediately.`
    : `License expires in ${result.daysRemaining} day${result.daysRemaining === 1 ? '' : 's'}. Please renew soon.`
  return (
    <div className={isGrace ? 'license-banner-grace' : 'license-banner-soon'}>
      <span className="flex items-center justify-center gap-2"><AlertTriangle size={14} />{message}</span>
    </div>
  )
}
