'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

export default function DirectoryBackLink({ city, children }: { city: string; children: ReactNode }) {
  return <Link href={`/dentists/${encodeURIComponent(city)}`} onNavigate={event => {
    if (window.history.state?.fromDirectory) {
      event.preventDefault()
      window.history.back()
    }
  }}>{children}</Link>
}
