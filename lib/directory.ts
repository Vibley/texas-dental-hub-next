import type { Clinic } from '@/app/types'

export type DirectorySort = 'featured' | 'rating' | 'reviews' | 'name'

export function sortClinics(clinics: Clinic[], sort: DirectorySort): Clinic[] {
  return [...clinics].sort((a, b) => {
    const byName = a.name.localeCompare(b.name)
    if (sort === 'rating') {
      return (b.google_rating || 0) - (a.google_rating || 0)
        || (b.google_review_count || 0) - (a.google_review_count || 0) || byName
    }
    if (sort === 'reviews') return (b.google_review_count || 0) - (a.google_review_count || 0) || byName
    if (sort === 'name') return byName
    return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || byName
  })
}
