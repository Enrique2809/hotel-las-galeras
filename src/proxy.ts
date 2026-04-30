import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const pathname = req.nextUrl.pathname

    // Solo admin puede ver reportes
    if (pathname.startsWith('/settings/reportes') && token?.rol !== 'admin') {
      return NextResponse.redirect(new URL('/sin-acceso', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

// Solo protege rutas /settings y /sin-acceso — todo lo demás es público
export const config = {
  matcher: ['/settings/:path*', '/sin-acceso'],
}
