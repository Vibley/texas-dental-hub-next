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
  if (hash === '#find') {
    const city = destination.querySelector('select')
    city?.focus({ preventScroll: true })
    // A sticky panel's viewport position changes as the results scroll.
    const hero = destination.previousElementSibling
    const bottom = hero?.getBoundingClientRect().bottom ?? destination.getBoundingClientRect().top
    const header = document.querySelector('.topbar')?.getBoundingClientRect().height ?? 0
    window.scrollTo({ top: window.scrollY + bottom - header, behavior })
    if (behavior === 'smooth') {
      destination.animate([{ outline: '3px solid #80afff' }, { outline: '3px solid transparent' }], 1500)
    }
    return
  }
  if (hash !== '#top') destination.tabIndex = -1
  destination.focus({ preventScroll: true })
  if (hash === '#footer-cities-title') {
    destination.scrollIntoView({ behavior, block: 'start' })
  } else {
    window.scrollTo({ top: 0, behavior })
  }
}

export default function ScrollToTop() {
  const pathname = usePathname()
  const router = useRouter()
  const pendingSearch = useRef<string | null>(null)
  const historyNavigation = useRef(false)
  const previousPath = useRef(pathname)
  const firstRender = useRef(true)
  useEffect(() => {
    function handlePopState() { historyNavigation.current = true; pendingSearch.current = null }
    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
      const target = new URL(link.href, window.location.href)
      if (target.origin !== window.location.origin) return
      pendingSearch.current = null
      const hash = link.hasAttribute('data-find') ? '#find' : target.hash
      if (sections.has(hash)) {
        event.preventDefault()
        if (target.pathname === location.pathname) {
          scrollToSection(hash)
        } else {
          pendingSearch.current = target.pathname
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
    const previous = previousPath.current
    previousPath.current = pathname
    if (!restoringHistory && /^\/dentists\/[^/]+\/[^/]+$/.test(pathname) &&
      (previous === pathname.slice(0, pathname.lastIndexOf('/')) ||
        (previous === '/' && pathname.startsWith('/dentists/houston/')))) {
      window.history.replaceState({ ...window.history.state, fromDirectory: true }, '')
    }
    firstRender.current = false
    historyNavigation.current = false
    const hash = pendingSearch.current === pathname ? '#find' : window.location.hash
    pendingSearch.current = null
    if (sections.has(hash)) {
      const frame = requestAnimationFrame(() => scrollToSection(hash))
      return () => cancelAnimationFrame(frame)
    }
    if (restoringHistory && typeof window.history.state?.directoryScroll === 'number') {
      const top = window.history.state.directoryScroll
      const frame = requestAnimationFrame(() => window.scrollTo({ top, behavior: 'instant' }))
      return () => cancelAnimationFrame(frame)
    }
    if (hash || restoringHistory) return
    const frame = requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [pathname])
  return null
}
