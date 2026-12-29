'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { inquiries } from '@/lib/inquiries'
import CitySearch from './CitySearch'

function toCityKey(city: string) {
  return city
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default function Header({ cities }: { cities: string[] }) {
  const pathname = usePathname()
  const isDirectory = pathname === '/' || /^\/dentists\/[^/]+\/?$/.test(pathname)
  const isClinicDetail = /^\/dentists\/[^/]+\/[^/]+\/?$/.test(pathname)

  const showNav = isDirectory || isClinicDetail || pathname === "/about" || Object.hasOwn(inquiries, pathname)

  return (
    <div className="topbar">
      <div className="topbar-inner">

        <Link href="/" className="brand">
          <img src="/brand/texas-tooth-blue.svg" alt="" className="brand-icon" />
          <div className="brand-main">
            <span className="brand-name">TexasDental<span className="brand-hub">Hub</span></span>
          </div>
        </Link>
        {showNav && (
          <nav className="hub-nav" aria-label="Main">
            <Link href={isDirectory ? '#find' : '/#find'}>Find a dentist</Link>
            <a href="#footer-cities-title">Browse cities</a>
            <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined}>About us</Link>
            <Link href="/list-your-practice">List your practice</Link>
          </nav>
        )}
      {!showNav && <div className="city-search-wrapper">
  <CitySearch
    cities={cities.map((c) => ({
      city_name: c,
      city_slug: toCityKey(c),
    }))}
  />
</div>}



      </div>
    </div>
  )
}
