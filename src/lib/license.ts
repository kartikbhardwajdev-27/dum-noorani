import { LicenseCheckResult, LicenseState, License } from '@/types'

export function checkLicenseStatus(license: License): LicenseCheckResult {
  const today = new Date(); today.setHours(0,0,0,0)
  const expiry = new Date(license.expiry_date); expiry.setHours(0,0,0,0)
  const msPerDay = 1000 * 60 * 60 * 24
  const daysRemaining = Math.floor((expiry.getTime() - today.getTime()) / msPerDay)

  if (!license.is_active) return { state: 'inactive', daysRemaining, graceEndsIn: 0, expiryDate: license.expiry_date, clientName: license.client_name }
  if (daysRemaining > 0) return { state: 'active', daysRemaining, graceEndsIn: 0, expiryDate: license.expiry_date, clientName: license.client_name }

  const daysOverdue = Math.abs(daysRemaining)
  const graceEndsIn = license.grace_period_days - daysOverdue
  if (graceEndsIn > 0) return { state: 'grace', daysRemaining, graceEndsIn, expiryDate: license.expiry_date, clientName: license.client_name }
  return { state: 'expired', daysRemaining, graceEndsIn: 0, expiryDate: license.expiry_date, clientName: license.client_name }
}

export function getLicenseMessage(result: LicenseCheckResult): string {
  switch (result.state) {
    case 'active': return result.daysRemaining <= 7 ? `Your license expires in ${result.daysRemaining} day${result.daysRemaining === 1 ? '' : 's'}. Please renew soon.` : ''
    case 'grace': return `Your license expired. You have ${result.graceEndsIn} day${result.graceEndsIn === 1 ? '' : 's'} left in your grace period.`
    case 'expired': return 'Your subscription has expired. Please contact your software provider to renew.'
    case 'inactive': return 'This software license has been deactivated. Please contact your software provider.'
    default: return ''
  }
}
