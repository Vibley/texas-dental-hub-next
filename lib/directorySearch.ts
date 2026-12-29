import type { Clinic } from '@/app/types'
import { insurancePlans } from './insurance'
import { sortClinics, type DirectorySort } from './directory'

export type DirectoryFilters = { service: string; insurance: string; availability: string; zip: string }
export type DirectorySearch = DirectoryFilters & { sort: DirectorySort; shown: number }
export const EMPTY_FILTERS: DirectoryFilters = { service: '', insurance: '', availability: '', zip: '' }
export const PAGE_SIZE = 10

export function readDirectorySearch(params: URLSearchParams): DirectorySearch {
  const sort = params.get('sort')
  const availability = params.get('availability') || ''
  const shown = Number(params.get('shown'))
  return {
    service: (params.get('service') || '').slice(0, 120),
    insurance: (params.get('insurance') || '').slice(0, 120),
    availability: ['new-patients', 'weekend', 'emergency'].includes(availability) ? availability : '',
    zip: (params.get('zip') || '').replace(/\D/g, '').slice(0, 5),
    sort: sort === 'rating' || sort === 'reviews' || sort === 'name' ? sort : 'featured',
    shown: Number.isSafeInteger(shown) && shown >= PAGE_SIZE ? Math.min(shown, 10000) : PAGE_SIZE,
  }
}

export function writeDirectorySearch(params: URLSearchParams, search: DirectorySearch): URLSearchParams {
  const next = new URLSearchParams(params)
  for (const key of ['service', 'insurance', 'availability', 'zip'] as const) {
    if (search[key]) next.set(key, search[key]); else next.delete(key)
  }
  if (search.sort !== 'featured') next.set('sort', search.sort); else next.delete('sort')
  if (search.shown > PAGE_SIZE) next.set('shown', String(search.shown)); else next.delete('shown')
  return next
}

export function filterDirectory(clinics: Clinic[], filters: DirectoryFilters, sort: DirectorySort): Clinic[] {
  return sortClinics(clinics.filter(clinic =>
    (!filters.service || clinic.services?.includes(filters.service)) &&
    (!filters.insurance || insurancePlans(clinic.insurances).includes(filters.insurance)) &&
    (!filters.zip || clinic.zip?.includes(filters.zip)) &&
    (filters.availability !== 'new-patients' || clinic.accepts_new_patients === true) &&
    (filters.availability !== 'emergency' || clinic.emergency_available === true) &&
    (filters.availability !== 'weekend' || clinic.weekend_open?.trim().toLowerCase() === 'yes')
  ), sort)
}

export function clinicMatches(clinic: Clinic, filters: DirectoryFilters): string[] {
  const reasons: string[] = []
  if (filters.insurance && insurancePlans(clinic.insurances).includes(filters.insurance)) reasons.push(`Lists ${filters.insurance}`)
  if (filters.service && clinic.services?.includes(filters.service)) reasons.push(`Offers ${filters.service}`)
  if (filters.availability === 'new-patients' && clinic.accepts_new_patients === true) reasons.push('Accepting new patients')
  if (filters.availability === 'emergency' && clinic.emergency_available === true) reasons.push('Emergency appointments listed')
  if (filters.availability === 'weekend' && clinic.weekend_open?.trim().toLowerCase() === 'yes') reasons.push('Weekend hours listed')
  if (filters.zip && clinic.zip?.includes(filters.zip)) reasons.push(`ZIP ${clinic.zip}`)
  return reasons
}
