'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { clinicMatches, EMPTY_FILTERS, type DirectoryFilters } from '@/lib/directorySearch'
import { insurancePlans } from '@/lib/insurance'
import RatingStars from './RatingStars'
import Icon from './Icon'
import CardCTA from '@/app/components/CardCTA'

type Clinic = {
  id: string
  name: string
  address: string
  phone?: string
  city: string
  featured?: boolean

  services?: string[]
  insurances?: string[]

  google_rating?: number
  google_review_count?: number
  google_maps_url?: string
  google_formatted_address?: string

  weekend_open?: string
  accepts_new_patients?: boolean
  emergency_available?: boolean
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function getClinicBadges(clinic: Clinic) {
  const badges: string[] = []

  if (clinic.accepts_new_patients === true) {
    badges.push('Accepting new patients')
  }

  if (clinic.emergency_available === true) {
    badges.push('Emergency appointments')
  }

  if (clinic.weekend_open?.trim().toLowerCase() === 'yes') {
    badges.push('Open weekends')
  }

  return badges
}

export default function ClinicCard({
  clinic,
  filters = EMPTY_FILTERS,
}: {
  clinic: Clinic
  filters?: DirectoryFilters
}) {
  const router = useRouter()

  const citySlug = clinic.city
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')

  const clinicSlug = slugify(clinic.name)

  const detailUrl =
    `/dentists/${citySlug}/${clinicSlug}`

  const matches = clinicMatches(clinic, filters)

  const badges = getClinicBadges(clinic)
  const plans = insurancePlans(clinic.insurances)
  const address = (clinic.google_formatted_address || clinic.address || '').replace(/,\s*USA\s*$/i, '')

  const visibleServices =
    clinic.services
      ?.filter(Boolean)
      .slice(0, 4) || []

  function goToDetail() {
    router.push(detailUrl, {
      scroll: true,
    })
  }

  return (
    <article
      className={`directory-result ${
        clinic.featured
          ? 'directory-result-featured'
          : ''
      }`}
      onClickCapture={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          (event.target as Element).closest('.practice-contact,dialog')) return
        const state = window.history.state
        window.history.replaceState({ ...state, directoryScroll: window.scrollY }, '')
      }}
      onClick={(e) => {
        if (
          (e.target as HTMLElement).closest(
            '.card-actions'
          )
        ) {
          return
        }

        goToDetail()
      }}
    >
      <div className="practice-monogram" aria-hidden="true">
        {clinic.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}
      </div>
      <div className="directory-result-main">

        {/* HEADER */}

        <div className="directory-result-header">

          <div className="directory-result-title-area">

            {clinic.featured && (
              <span className="directory-featured-badge">
                <Icon name="star" /> Featured
              </span>
            )}

            <h3 className="directory-result-name">
              <Link prefetch={false}
                href={detailUrl}
                onClick={(e) => { e.stopPropagation() }}
              >
                {clinic.name}
              </Link>
            </h3>

          </div>

          {/* RATING */}

          <div className="directory-rating">

            {typeof clinic.google_rating ===
              'number' &&
            clinic.google_rating > 0 ? (
              <>
                <RatingStars rating={clinic.google_rating} />

                <strong>
                  {clinic.google_rating.toFixed(1)}
                </strong>

                {typeof clinic.google_review_count ===
                  'number' && (
                  <span className="directory-review-count">
                    (
                    {clinic.google_review_count.toLocaleString()}
                    {' '}Google reviews)
                  </span>
                )}
              </>
            ) : (
              <span className="directory-review-count">
                New clinic profile
              </span>
            )}

          </div>

        </div>

        {/* ADDRESS */}

        <div className="directory-address">
          <Icon name="pin" />

          <span>
            {address}
          </span>
        </div>

        {/* BADGES */}

        {badges.length > 0 && (
          <div className="directory-badges">

            {badges.map((badge) => (
              <span
                key={badge}
                className="directory-badge"
              >
                <Icon name="check" /> {badge}
              </span>
            ))}

          </div>
        )}

        {matches.length > 0 && <div className="directory-match-summary">
          <span className="directory-match-label">Matches your search</span>
          <ul>{matches.map(match => <li key={match}><Icon name="check" />{match}</li>)}</ul>
        </div>}

        {visibleServices.length > 0 && (
          <div className="practice-summary">
            <Icon name="tooth" /> {visibleServices.join(' \u00b7 ')}
          </div>
        )}
        {plans.length > 0 && !filters.insurance && (
          <div className="practice-summary">
            <Icon name="shield" />
            <span>Insurance: {plans.slice(0, 3).join(', ')}
              {plans.length > 3 && ` +${plans.length - 3} more`}
            </span>
          </div>
        )}
      </div>

      {/* ACTION AREA */}

      <div
        className="directory-result-actions"
        onClick={(e) => e.stopPropagation()}
      >
        <CardCTA
          clinicId={clinic.id}
          phone={clinic.phone}
          city={citySlug}
          clinicName={clinic.name}
        />
        <Link prefetch={false} href={detailUrl} className="directory-profile-link">
          View practice details <Icon name="arrow" />
        </Link>
      </div>

    </article>
  )
}
