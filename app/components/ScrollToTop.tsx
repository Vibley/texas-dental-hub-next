'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'

const sections = new Set(['#top', '#find', '#footer-cities-title'])

function scrollToSection(hash: string) {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  const destination = hash === '#top' ? document.querySelector<HTMLElement>('.brand') :
    document.getElementById(hash.slice(1))
  if (!destination) return

  if (sections.has(window.location.hash)) {
    history.replaceState(history.state, '', location.pathname + location.search)
  }
  if (hash !== '#top') destination.tabIndex = -1
  destination.focus({ preventScroll: true })
  if (hash === '#footer-cities-title') {
    destination.scrollIntoView({ behavior, block: 'start' })
  } else {
    // The directory filters stick below the header as the page scrolls.
    window.scrollTo({ top: 0, behavior })
  }
}

export default function ScrollToTop() {
  const pathname = usePathname()
  const router = useRouter()
  const pendingSearch = useRef(false)
  const historyNavigation = useRef(false)
  const firstRender = useRef(true)
  useEffect(() => {
    function handlePopState() { historyNavigation.current = true; pendingSearch.current = false }
    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
      const target = new URL(link.href, window.location.href)
      if (target.origin !== window.location.origin) return
      pendingSearch.current = false
      if (sections.has(target.hash)) {
        event.preventDefault()
        if (target.pathname === location.pathname) {
          scrollToSection(target.hash)
        } else {
          pendingSearch.current = true
          router.push(target.pathname + target.search, { scroll: false })
        }
        return
      }
      if (target.pathname === window.location.pathname && !target.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
    }
    document.addEventListener('click', handleClick, true)
    window.addEventListener('popstate', handlePopState)
    return () => {
      document.removeEventListener('click', handleClick, true)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [router])

  useEffect(() => {
    const restoringHistory = historyNavigation.current || (firstRender.current &&
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'back_forward')
    firstRender.current = false
    historyNavigation.current = false
    const hash = pendingSearch.current && pathname === '/' ? '#find' : window.location.hash
    pendingSearch.current = false
    if (sections.has(hash)) {
      const frame = requestAnimationFrame(() => scrollToSection(hash))
      return () => cancelAnimationFrame(frame)
    }
    if (hash || restoringHistory) return
    const frame = requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [pathname])
  return null
}
