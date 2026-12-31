'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { inquiries } from '@/lib/inquiries'
import CitySearch from './CitySearch'

import Icon from './Icon'
import { useEffect, useRef, useState } from 'react'
import { getNearbyCities, type CityLocation } from '@/lib/nearbyCities'
import './nearby-menu.css'

function NearbyMenu({ cities, slug }: { cities: CityLocation[]; slug: string }) {
  const menu = useRef<HTMLDetailsElement>(null)
  const [allCities, setAllCities] = useState(false)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const city = cities.find(item => item.city_slug === slug)
  const nearby = getNearbyCities(cities, slug, 6)

  const matches = allCities
    ? cities.filter(item => item.city_name.toLowerCase().includes(query.trim().toLowerCase()))
    : []

  useEffect(() => {
    if (allCities) search.current?.focus()
  }, [allCities])

  function resetMenu() {
    setAllCities(false)
    setQuery('')
  }

  useEffect(() => {
    function dismiss(event: Event) {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])

  return (
    <details ref={menu} className="nearby-menu" onToggle={event => {
      if (!event.currentTarget.open) resetMenu()
    }} onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.stopPropagation()
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }
    }}>
      <summary><span className="mobile-nav-icon"><Icon name="pin" /></span>Nearby cities</summary>
      <div onClick={event => {
        if ((event.target as Element).closest('a') && menu.current) menu.current.open = false
      }}>
        {allCities ? (
          <>
            <button type="button" className="cities-switch cities-back" onClick={() => {
              resetMenu()
              menu.current?.querySelector('summary')?.focus()
            }}><Icon name="arrow" /> Nearby cities</button>
            <input ref={search} type="search" aria-label="Search Texas cities" placeholder="Search Texas cities"
              value={query} onChange={event => setQuery(event.target.value)} />
            <div className="cities-list">
              {matches.map(item => (
                <Link prefetch={false} key={item.city_slug} href={'/dentists/' + item.city_slug}>
                  {item.city_name}
                </Link>
              ))}
              {!matches.length && <p role="status">No matching cities. Try another name.</p>}
            </div>
          </>
        ) : (
          <>
            <div className="nearby-heading">
              <Icon name="pin" />
              <div>
                <strong>{city ? 'Near ' + city.city_name + ', TX' : 'Nearby cities'}</strong>
                {nearby.length > 0 && <small>Approx. straight-line distances</small>}
              </div>
            </div>
            <div className="cities-list">
              {nearby.map(item => {
                const miles = item.distance / 1.609344
                return (
                  <Link key={item.city_slug} href={'/dentists/' + item.city_slug}>
                    {item.city_name}
                    <span>{miles < 1 ? '<1' : Math.round(miles)} mi</span>
                  </Link>
                )
              })}
              {!nearby.length && <p>No nearby cities are listed for this area.</p>}
            </div>
            <button type="button" className="cities-switch" onClick={() => setAllCities(true)}>
              Explore all Texas cities <Icon name="arrow" />
            </button>
          </>
        )}
      </div>
    </details>
  )
}

export default function Header({ cities }: { cities: CityLocation[] }) {
  const pathname = usePathname()
  const isDirectory = pathname === '/' || /^\/dentists\/[^/]+\/?$/.test(pathname)
  const isClinicDetail = /^\/dentists\/[^/]+\/[^/]+\/?$/.test(pathname)

  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const searchPath = isDirectory ? pathname : isClinicDetail ? pathname.split('/').slice(0, 3).join('/') : '/'

  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      const target = event.target as Node
      if (!nav.current?.contains(target) && !toggle.current?.contains(target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  const showDirectoryLinks = isDirectory || isClinicDetail
  const showNav = showDirectoryLinks || Object.hasOwn(inquiries, pathname) ||
    ['/about', '/privacy-policy', '/terms-of-service', '/disclaimer'].includes(pathname)

  return (
    <div className="topbar">
      <div className="topbar-inner">

        <Link href="/" className="brand">
          <img src="/brand/texas-dental-hub.png" alt="TexasDentalHub" className="hub-wordmark" width="2172" height="724" />
        </Link>
        {showNav && (
          <>
          <button className="hub-toggle" type="button" ref={toggle} aria-label="Main menu"
            aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}
            onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
          <nav ref={nav} id="main-nav" className="hub-nav" aria-label="Main" data-open={open}
            onClick={event => { if ((event.target as Element).closest('a')) setOpen(false) }}
            onKeyDown={event => {
              if (event.key === 'Escape' && open) {
                setOpen(false)
                toggle.current?.focus()
              }
            }}>
            {showDirectoryLinks && (
              <>
                {isClinicDetail && (
                  <Link className="find-dentist" data-find href={searchPath}>
                    <Icon name="search" /> Find a dentist
                  </Link>
                )}
                <NearbyMenu key={pathname} cities={cities} slug={pathname.split('/')[2] || 'houston'} />
              </>
            )}
            <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined}>
              <span className="mobile-nav-icon"><Icon name="info" /></span>About us
            </Link>
            <Link href="/list-your-practice" aria-current={pathname === "/list-your-practice" ? "page" : undefined}>
              <span className="mobile-nav-icon"><Icon name="building" /></span>List your practice
            </Link>
          </nav>
          </>
        )}
        {!showNav && <div className="city-search-wrapper"><CitySearch cities={cities} /></div>}



      </div>
    </div>
  )
}
