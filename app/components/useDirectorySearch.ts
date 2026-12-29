'use client'

import { useLayoutEffect, useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { Clinic } from '@/app/types'
import type { DirectorySort } from '@/lib/directory'
import { EMPTY_FILTERS, PAGE_SIZE, filterDirectory, readDirectorySearch, writeDirectorySearch, type DirectoryFilters, type DirectorySearch } from '@/lib/directorySearch'

export default function useDirectorySearch(clinics: Clinic[]) {
  const pathname = usePathname()
  const params = useSearchParams()
  const query = params.toString()
  const search = useMemo(() => readDirectorySearch(new URLSearchParams(query)), [query])
  const filteredClinics = useMemo(() => filterDirectory(clinics, search, search.sort), [clinics, search])
  const [shown, setShown] = useState(search.shown)
  const visibleClinics = filteredClinics.slice(0, shown)

  useLayoutEffect(() => {
    const url = new URL(window.location.href)
    const legacy = url.searchParams.has('shown')
    if (legacy) url.searchParams.delete('shown')
    const key = url.pathname + url.search
    const saved = window.history.state?.directory
    const count = !legacy && saved?.key === key ? saved.shown : search.shown
    setShown(count)
    if (legacy) {
      window.history.replaceState({ directory: { key, shown: count } }, '', url)
    }
  }, [pathname, query, search.shown])

  function update(next: DirectorySearch) {
    const updated = writeDirectorySearch(new URLSearchParams(window.location.search), next).toString()
    const key = pathname + (updated ? '?' + updated : '')
    setShown(next.shown)
    window.history.replaceState({ directory: { key, shown: next.shown } }, '', key + window.location.hash)
  }

  return {
    filters: search as DirectoryFilters,
    sort: search.sort,
    filteredClinics,
    visibleClinics,
    hasFilters: Boolean(search.service || search.insurance || search.availability || search.zip),
    setFilters: (filters: DirectoryFilters) => update({ ...search, ...filters, shown: PAGE_SIZE }),
    setSort: (sort: DirectorySort) => update({ ...search, sort, shown: PAGE_SIZE }),
    resetFilters: () => update({ ...search, ...EMPTY_FILTERS, shown: PAGE_SIZE }),
    handleLoadMore: () => update({ ...search, shown: Math.min(shown + PAGE_SIZE, filteredClinics.length) }),
  }
}
