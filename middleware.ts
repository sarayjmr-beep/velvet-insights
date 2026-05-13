// middleware.ts — Velvet Insights route protection
// Destination: middleware.ts (project root)

import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_ROUTES = ['/', '/login', '/register', '/pricing', '/auth/callback']
const AUTH_ROUTES   = ['/login', '/register']

export async function middleware(req: NextRequest) {
  const res  = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  const { data: { session } } = await supabase.auth.getSession()

  const path = req.nextUrl.pathname
  const isPublic = PUBLIC_ROUTES.some(r => path === r || path.startsWith('/auth/'))
  const isAuthRoute = AUTH_ROUTES.includes(path)

  // Already logged in → redirect away from auth pages
  if (session && isAuthRoute) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Not logged in → redirect to login for protected routes
  if (!session && !isPublic) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('redirect', path)
    return NextResponse.redirect(loginUrl)
  }

  return res
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public|api/webhook).*)',
  ],
}
