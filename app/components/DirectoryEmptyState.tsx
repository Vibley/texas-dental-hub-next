'use client'

import Link from 'next/link'

export default function DirectoryEmptyState({ cityName, hasFilters, onReset, nearbyCities }: {
  cityName: string
  hasFilters: boolean
  onReset: () => void
  nearbyCities: { city_name: string; city_slug: string }[]
}) {
  return (
    <div className="directory-empty-state directory-recovery">
      <h3>No dentists found in {cityName}</h3>
      <p>{hasFilters ? 'No practices match these filters. Clear your filters to see all listings in this city.' : 'There are no practices listed here yet. Try another city using the city selector above.'}</p>
      {hasFilters && <button type="button" className="directory-reset-button" onClick={onReset}>Clear search filters</button>}
      {nearbyCities.length > 0 && <div className="directory-recovery-cities">
        <h4>Browse nearby cities</h4>
        <p>Start a fresh search in another city.</p>
        <div>{nearbyCities.slice(0, 4).map(city => <Link key={city.city_slug} href={`/dentists/${city.city_slug}`}>{city.city_name}</Link>)}</div>
      </div>}
    </div>
  )
}
