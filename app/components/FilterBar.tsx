'use client'

import { useMemo, useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { insurancePlans } from '@/lib/insurance'
import { EMPTY_FILTERS, type DirectoryFilters } from '@/lib/directorySearch'
import Icon from './Icon'
import './practice-ui.css'
import type { Clinic } from '@/app/types'

type Props = {
  cities?: { city_name: string; city_slug: string }[]
  currentCity?: string
  clinics: Clinic[]
  filters: DirectoryFilters
  onChange: (filters: DirectoryFilters) => void
}

export default function FilterBar({ clinics, filters, onChange, cities = [], currentCity = 'houston' }: Props) {
  const router = useRouter()
  const filtersId = useId()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const { service: serviceFilter, insurance: insuranceFilter, availability: practiceFilter, zip: zipFilter } = filters
  const setServiceFilter = (service: string) => onChange({ ...filters, service })
  const setInsuranceFilter = (insurance: string) => onChange({ ...filters, insurance })
  const setPracticeFilter = (availability: string) => onChange({ ...filters, availability })
  const setZipFilter = (zip: string) => onChange({ ...filters, zip })
  const clearFilters = () => onChange(EMPTY_FILTERS)
  const activeFilterCount = [serviceFilter, insuranceFilter, practiceFilter, zipFilter].filter(Boolean).length
  const hasActiveFilters = activeFilterCount > 0
  const services = useMemo(() => Array.from(new Set([
    ...clinics.flatMap(clinic => clinic.services || []).filter(Boolean),
    ...(serviceFilter ? [serviceFilter] : []),
  ])).sort(), [clinics, serviceFilter])
  const insurances = useMemo(() => Array.from(new Set([
    ...clinics.flatMap(clinic => insurancePlans(clinic.insurances)),
    ...(insuranceFilter ? [insuranceFilter] : []),
  ])).sort(), [clinics, insuranceFilter])

  /* =====================================================
     DISPLAY LABEL FOR PRACTICE FILTER CHIP
     ===================================================== */

  function getPracticeFilterLabel() {
    switch (practiceFilter) {
      case 'new-patients':
        return 'Accepting New Patients'

      case 'emergency':
        return 'Emergency Appointments'

      case 'weekend':
        return 'Open Weekends'

      default:
        return ''
    }
  }

  /* =====================================================
     UI
     ===================================================== */

  return (
    <div className="filter-wrapper">

      <div id={filtersId} className={`filter-row ${filtersOpen ? "" : "mobile-filters-collapsed"}`}>
        <label className="directory-field">
          <span><Icon name="pin" /> City</span>
          <select aria-label="City" value={currentCity} onChange={event => router.push(`/dentists/${event.target.value}`)}>
            {cities.map(city => <option key={city.city_slug} value={city.city_slug}>{city.city_name}, TX</option>)}
          </select>
        </label>

        {/* SERVICE */}

        <label className="directory-field">
          <span><Icon name="tooth" /> Service</span>
        <select
          aria-label="Filter by dental service"
          value={serviceFilter}
          onChange={(e) =>
            setServiceFilter(e.target.value)
          }
        >
          <option value="">
            All Services
          </option>

          {services.map((service) => (
            <option
              key={service}
              value={service}
            >
              {service}
            </option>
          ))}
        </select>
        </label>


        {/* INSURANCE */}

        <label className="directory-field">
          <span><Icon name="shield" /> Insurance</span>
        <select
          aria-label="Filter by insurance"
          value={insuranceFilter}
          onChange={(e) =>
            setInsuranceFilter(e.target.value)
          }
        >
          <option value="">
            All Insurance
          </option>

          {insurances.map((insurance) => (
            <option
              key={insurance}
              value={insurance}
            >
              {insurance}
            </option>
          ))}
        </select>
        </label>


        {/* PRACTICE OPTIONS */}

        <label className="directory-field">
          <span><Icon name="calendar" /> Availability</span>
        <select
          aria-label="Filter by practice options"
          value={practiceFilter}
          onChange={(e) =>
            setPracticeFilter(e.target.value)
          }
        >
          <option value="">
            Practice Options
          </option>

          <option value="new-patients">
            Accepting New Patients
          </option>

          <option value="emergency">
            Emergency Appointments
          </option>

          <option value="weekend">
            Open Weekends
          </option>
        </select>
        </label>


        {/* ZIP CODE */}

        <label className="directory-field">
          <span><Icon name="hash" /> ZIP code</span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={5}
          aria-label="Filter by ZIP code"
          placeholder="ZIP Code"
          value={zipFilter}
          onChange={(e) => {
            const value =
              e.target.value.replace(/\D/g, '')

            setZipFilter(value)
          }}
        />
        </label>

      </div>


      <button type="button" className="mobile-filter-toggle" aria-expanded={filtersOpen} aria-controls={filtersId} onClick={() => setFiltersOpen(current => !current)}><Icon name="filters" />{filtersOpen ? 'Hide filters' : 'Filters'}{activeFilterCount > 0 && ` (${activeFilterCount})`}</button>

      {/* =================================================
          ACTIVE FILTERS
          ================================================= */}

      {hasActiveFilters && (
        <div className="active-filters">

          {serviceFilter && (
            <span className="filter-chip">

              {serviceFilter}

              <button
                type="button"
                aria-label={`Remove ${serviceFilter} filter`}
                onClick={() =>
                  setServiceFilter('')
                }
              >
                <Icon name="close" />
              </button>

            </span>
          )}


          {insuranceFilter && (
            <span className="filter-chip">

              {insuranceFilter}

              <button
                type="button"
                aria-label={`Remove ${insuranceFilter} filter`}
                onClick={() =>
                  setInsuranceFilter('')
                }
              >
                <Icon name="close" />
              </button>

            </span>
          )}


          {practiceFilter && (
            <span className="filter-chip">

              {getPracticeFilterLabel()}

              <button
                type="button"
                aria-label="Remove practice option filter"
                onClick={() =>
                  setPracticeFilter('')
                }
              >
                <Icon name="close" />
              </button>

            </span>
          )}


          {zipFilter && (
            <span className="filter-chip">

              ZIP: {zipFilter}

              <button
                type="button"
                aria-label="Remove ZIP code filter"
                onClick={() =>
                  setZipFilter('')
                }
              >
                <Icon name="close" />
              </button>

            </span>
          )}


          <button
            type="button"
            className="clear-filters"
            onClick={clearFilters}
          >
            Reset all filters
          </button>

        </div>
      )}

    </div>
  )
}