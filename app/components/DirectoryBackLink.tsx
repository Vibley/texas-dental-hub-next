import Link from 'next/link'
import type { ReactNode } from 'react'

export default function DirectoryBackLink({ city, children }: { city: string; children: ReactNode }) {
  return <Link href={`/dentists/${encodeURIComponent(city)}`}>{children}</Link>
}
