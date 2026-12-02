import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { assertEnvironment } from '@/lib/environment.mjs'

const PROTECTED_ROUTES = ['/profile', '/settings']

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  // The public daily edition and its assets don't need an account lookup.
  const pathname = request.nextUrl.pathname
  if (pathname === '/' || pathname === '/puzzle' || pathname.startsWith('/daily/') ||
      pathname === '/api/editions' || pathname.startsWith('/api/editions/')) return supabaseResponse

  // Skip if Supabase credentials are missing (e.g., build time)
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return supabaseResponse
  }

  assertEnvironment()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // Refresh session — do not remove this call
  const { data: { user } } = await supabase.auth.getUser()

  // Inside the Discord Activity there's no Supabase session — auth rides on the
  // activity cookie instead. Presence is enough to pass the edge gate; the cookie
  // is cryptographically verified server-side in getCurrentUser().
  const hasActivitySession = request.cookies.has('puddle.activity')

  if (!user && !hasActivitySession && PROTECTED_ROUTES.some(r => pathname.startsWith(r))) {
    const url = request.nextUrl.clone()
    url.pathname = '/sign-in'
    url.searchParams.set('returnTo', pathname)
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
