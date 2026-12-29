'use client'

import { useMemo } from 'react'
import ClinicCard from './components/ClinicCard'
import FilterBar from './components/FilterBar'
import DirectoryToolbar from './components/DirectoryToolbar'
import useDirectorySearch from './components/useDirectorySearch'
import DirectoryEmptyState from './components/DirectoryEmptyState'
import { getNearbyCities } from '@/lib/nearbyCities'
import DirectorySupportingContent from '@/app/components/DirectorySupportingContent'
import type { Clinic } from '@/app/types'

type City = {
  city_name: string
  city_slug: string
  latitude?: number
  longitude?: number
}

export default function HomePage({
  cities,
  initialClinics,
}: {
  cities: City[]
  initialClinics: Clinic[]
}) {
  const clinics = initialClinics
  const { filters, setFilters, filteredClinics, visibleClinics, hasMoreClinics, sort, setSort, handleLoadMore, hasFilters, resetFilters } = useDirectorySearch(clinics)

  /*
   * Find the closest cities to Houston for
   * homepage internal navigation.
   */
  const nearbyCities = useMemo(() => getNearbyCities(cities, 'houston'), [cities])

  return (
    <>
      {/* =====================================================
          HERO
          ===================================================== */}

      <div className="directory-hero">

        <h1>
          Find Top-Rated Dentists in <span>Houston,&nbsp;TX</span>
        </h1>

        <p>Compare Google ratings, services and insurance. Contact practices directly.</p>

      </div>


      {/* =====================================================
          SEARCH / FILTER PANEL
          ===================================================== */}

      <div id="find" className="directory-search">
        <FilterBar
          cities={cities}
          currentCity="houston"
          clinics={clinics}
          filters={filters}
          onChange={setFilters}
        />

      </div>


      {/* =====================================================
          DIRECTORY RESULTS
          ===================================================== */}

      <section className="section directory-results-section">
        <DirectoryToolbar cityName="Houston" total={filteredClinics.length} shown={visibleClinics.length} sort={sort} onSort={setSort} />

        {filteredClinics.length > 0 ? (
          <>

            <div className="directory-results-list">

              {visibleClinics.map((clinic) => (

                <ClinicCard
                  key={clinic.id}
                  clinic={clinic}
                  filters={filters}
                />

              ))}

            </div>


            {/* =================================================
                LOAD MORE
                ================================================= */}

            {hasMoreClinics && (

              <div className="directory-load-more">

                <button
                  type="button"
                  className="directory-load-more-button"
                  onClick={handleLoadMore}
                >
                  Load More Dentists
                </button>

              
              </div>

            )}


          </>
        ) : (

          <DirectoryEmptyState cityName="Houston" hasFilters={hasFilters} onReset={resetFilters} nearbyCities={nearbyCities} />

        )}

      </section>


      <DirectorySupportingContent cityName="Houston" nearbyCities={nearbyCities} />

    </>
  )
}