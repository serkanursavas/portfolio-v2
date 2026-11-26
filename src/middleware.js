import { NextResponse } from 'next/server'

// Portfolio v2 yedeği iç adreste durur ve doğrudan açılamaz.
// Yalnızca LEGACY_V2_PATH ortam değişkenindeki gizli önekle erişilir:
//   LEGACY_V2_PATH=v2-xxxxxxxx  →  https://serkanursavas.me/v2-xxxxxxxx/
// Değişken yoksa v2 tamamen kapalıdır. Gizli önek repoya yazılmaz.
const INTERNAL = '/legacy-v2'

export function middleware(req) {
  const { pathname } = req.nextUrl

  if (pathname === INTERNAL || pathname.startsWith(`${INTERNAL}/`)) {
    return NextResponse.rewrite(new URL('/__not-found__', req.url))
  }

  const secret = process.env.LEGACY_V2_PATH?.replace(/^\/+|\/+$/g, '')
  if (secret) {
    const prefix = `/${secret}`
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      const url = req.nextUrl.clone()
      url.pathname = INTERNAL + (pathname.slice(prefix.length) || '/')
      const headers = new Headers(req.headers)
      headers.set('x-legacy-base', prefix)
      return NextResponse.rewrite(url, { request: { headers } })
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/|api/|.*\\..*).*)'],
}
