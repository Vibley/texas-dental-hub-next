"use client"


import FilterBar from "@/app/components/FilterBar"
import ClinicCard from "@/app/components/ClinicCard"
import DirectoryToolbar from "@/app/components/DirectoryToolbar"
import useDirectorySearch from "@/app/components/useDirectorySearch"
import DirectoryEmptyState from "@/app/components/DirectoryEmptyState"
import DirectorySupportingContent from '@/app/components/DirectorySupportingContent'
import type { Clinic } from "@/app/types"

type CitySeo = {
  intro_paragraph1: string | null
  intro_paragraph2: string | null
  meta_title: string | null
  meta_description: string | null
}



export default function CityClient({
  city,
  cityName,
  cities,
  clinics,
  citySeo,
  nearbyCities,
}: {
  city: string
  cities: { city_name: string; city_slug: string }[]
  cityName: string
  clinics: Clinic[]
  citySeo: CitySeo | null
  nearbyCities: {
    distance: number
    city_name: string
    city_slug: string
  }[]
}) {
  const { filters, setFilters, filteredClinics, visibleClinics, hasMoreClinics, sort, setSort, handleLoadMore, hasFilters, resetFilters } = useDirectorySearch(clinics)

  return (
    <div className="container">

      {/* =====================================================
          HERO
          ===================================================== */}

      <div className="directory-hero">

        <h1>
          Find Dentists in <span>{cityName}</span>
        </h1>

        <p>Compare local dentists by Google rating, services, and insurance.</p>

      </div>


      {/* =====================================================
          SEARCH / FILTER PANEL
          ===================================================== */}

      <div id="find" className="directory-search">
        <FilterBar
          cities={cities}
          currentCity={city}
          clinics={clinics}
          filters={filters}
          onChange={setFilters}
        />

      </div>


      {/* =====================================================
          DIRECTORY RESULTS
          ===================================================== */}

      <section className="section directory-results-section">
        <DirectoryToolbar cityName={cityName} total={filteredClinics.length} shown={visibleClinics.length} sort={sort} onSort={setSort} />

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

          <DirectoryEmptyState cityName={cityName} hasFilters={hasFilters} onReset={resetFilters} nearbyCities={nearbyCities} />

        )}

      </section>


      {(citySeo?.intro_paragraph1 || citySeo?.intro_paragraph2) && (
        <section className="section directory-city-context">
          <h2>Finding dental care in {cityName}</h2>
          {citySeo.intro_paragraph1 && <p>{citySeo.intro_paragraph1}</p>}
          {citySeo.intro_paragraph2 && <p>{citySeo.intro_paragraph2}</p>}
        </section>
      )}

      <DirectorySupportingContent cityName={cityName} nearbyCities={nearbyCities} />

    </div>
  )
}