import { inquiries } from './lib/inquiries'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const url = request.nextUrl

  if (url.pathname === '/contact') {
    const type = url.searchParams.get('type')
    const path = type === 'Claim Listing' ? '/claim-listing' :
      Object.entries(inquiries).find(([, inquiry]) => inquiry.type === type)?.[0]
    if (path) {
      const destination = url.clone()
      destination.pathname = path
      destination.searchParams.delete('type')
      return NextResponse.redirect(destination, 308)
    }
  }

  if (url.pathname.includes('/clinic/')) {
    const newPath = url.pathname.replace('/clinic', '')
    return NextResponse.redirect(new URL(newPath, request.url), 301)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/contact', '/dentists/:path*'],
}