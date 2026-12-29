'use client'

import { useMemo } from 'react'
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
  const visibleClinics = filteredClinics.slice(0, search.shown)

  function update(next: DirectorySearch) {
    const updated = writeDirectorySearch(new URLSearchParams(window.location.search), next).toString()
    window.history.replaceState(null, '', pathname + (updated ? `?${updated}` : '') + window.location.hash)
  }

  return {
    filters: search as DirectoryFilters,
    sort: search.sort,
    filteredClinics,
    visibleClinics,
    hasMoreClinics: search.shown < filteredClinics.length,
    hasFilters: Boolean(search.service || search.insurance || search.availability || search.zip),
    setFilters: (filters: DirectoryFilters) => update({ ...search, ...filters, shown: PAGE_SIZE }),
    setSort: (sort: DirectorySort) => update({ ...search, sort, shown: PAGE_SIZE }),
    resetFilters: () => update({ ...search, ...EMPTY_FILTERS, shown: PAGE_SIZE }),
    handleLoadMore: () => update({ ...search, shown: Math.min(search.shown + PAGE_SIZE, filteredClinics.length) }),
  }
}
