'use client'

import { useId } from 'react'
import type { DirectorySort } from '@/lib/directory'
import './directory.css'

export default function DirectoryToolbar({ cityName, total, shown, sort, onSort }: {
  cityName: string
  total: number
  shown: number
  sort: DirectorySort
  onSort: (value: DirectorySort) => void
}) {
  const id = useId()
  return (
    <div className="directory-toolbar">
      <div className="result-count">
        <h2>Dentists in {cityName}</h2>
        <p role="status" aria-live="polite" aria-atomic="true">
          {total} {total === 1 ? 'result' : 'results'}
          <span className="count-detail">, showing {shown}</span>
        </p>
      </div>
      <div className="directory-sort">
        <label htmlFor={id}>Sort by</label>
        <select id={id} value={sort} onChange={event => onSort(event.target.value as DirectorySort)}>
          <option value="featured">Featured first</option>
          <option value="rating">Highest rated</option>
          <option value="reviews">Most reviewed</option>
          <option value="name">Name: A–Z</option>
        </select>
      </div>
    </div>
  )
}
