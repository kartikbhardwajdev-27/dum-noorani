import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { checkLicenseStatus } from '@/lib/license'
import type { License } from '@/types'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl
  const publicPaths = ['/auth/login', '/license-expired']

  if (publicPaths.some(p => pathname.startsWith(p))) {
    if (user && pathname.startsWith('/auth/login')) return NextResponse.redirect(new URL('/dashboard', request.url))
    return response
  }
  if (!user) return NextResponse.redirect(new URL('/auth/login', request.url))

  const { data: licenseData } = await supabase.from('license').select('*').single()
  if (licenseData) {
    const result = checkLicenseStatus(licenseData as License)
    if (result.state === 'expired' || result.state === 'inactive') {
      if (!pathname.startsWith('/license-expired')) return NextResponse.redirect(new URL('/license-expired', request.url))
    }
  }
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
}
