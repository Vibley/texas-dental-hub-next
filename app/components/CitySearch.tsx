'use client'

import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import './practice-ui.css'

type City = { city_name: string; city_slug: string }

export default function CitySearch({ cities, currentCity }: { cities: City[]; currentCity?: string }) {
  const router = useRouter()
  const id = useId()
  const [query, setQuery] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [highlightIndex, setHighlightIndex] = useState(-1)
  const normalized = (query ?? '').trim().toLowerCase().replace(/,\s*tx$/, '')
  const results = normalized.length >= 2 ? cities.filter(city => city.city_name.toLowerCase().includes(normalized)).slice(0, 8) : []
  const expanded = open && normalized.length >= 2

  function selectCity(city: City) {
    setQuery(null)
    setOpen(false)
    setHighlightIndex(-1)
    router.push(`/dentists/${city.city_slug}`)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      if (currentCity) setQuery(null)
      setOpen(false)
      setHighlightIndex(-1)
      return
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && results.length) {
      event.preventDefault()
      setOpen(true)
      setHighlightIndex(current => event.key === 'ArrowDown'
        ? (current + 1) % results.length
        : current <= 0 ? results.length - 1 : current - 1)
    }
    if (event.key === 'Enter' && expanded && results.length) {
      event.preventDefault()
      selectCity(results[highlightIndex >= 0 ? highlightIndex : 0])
    }
  }

  return (
    <div className="city-search" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setOpen(false)
        if (currentCity) setQuery(null)
      }
    }}>
      <input type="text" role="combobox" aria-label={currentCity ? 'City' : 'Search city'} aria-autocomplete="list"
        aria-expanded={expanded} aria-controls={`${id}-cities`}
        aria-activedescendant={expanded && highlightIndex >= 0 && results[highlightIndex] ? `${id}-city-${highlightIndex}` : undefined}
        autoComplete="off" enterKeyHint="search" placeholder="Search city" value={query ?? (currentCity ? `${currentCity}, TX` : '')}
        onChange={event => { setQuery(event.target.value); setOpen(true); setHighlightIndex(-1) }}
        onFocus={event => {
          if (currentCity) event.target.select()
          setOpen(true)
        }} onKeyDown={handleKeyDown} className="city-search-input" />
      <div id={`${id}-cities`} role="listbox" aria-label="Cities" className="city-search-dropdown" hidden={!expanded || !results.length}>
        {results.map((city, index) => (
          <div key={city.city_slug} id={`${id}-city-${index}`} role="option" aria-selected={index === highlightIndex}
            className={`city-search-item ${index === highlightIndex ? 'active' : ''}`}
            onMouseDown={event => event.preventDefault()} onMouseEnter={() => setHighlightIndex(index)}
            onClick={() => selectCity(city)}>{city.city_name}</div>
        ))}
      </div>
      {expanded && !results.length && <div className="city-search-dropdown city-search-empty" role="status">No matching cities. Try another city name.</div>}
    </div>
  )
}
