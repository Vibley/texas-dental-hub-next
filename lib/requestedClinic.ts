import type { SupabaseClient } from '@supabase/supabase-js'

export async function findRequestedClinic(supabase: SupabaseClient, clinicId: string | number) {
  const { data: clinic, error } = await supabase
    .from('clinics')
    .select('id, name, city, address, zip, google_formatted_address')
    .eq('id', clinicId)
    .maybeSingle()

  if (error?.code === '22P02' || error?.code === '22003') return null
  if (error) throw error
  if (!clinic) return null

  const city = clinic.city.trim()
  const address = clinic.address?.trim().replace(/,\s*$/, '')
  const zip = String(clinic.zip ?? '').trim()
  let fullAddress = clinic.google_formatted_address?.trim() || address || null

  if (fullAddress === address && address) {
    const stateAndZip = /(?:,\s*|\s+)(?:TX|Texas)(?:\s+\d{5}(?:-\d{4})?)?$/i
    const locality = address.split(',').at(-1)?.trim()

    if (stateAndZip.test(address)) {
      if (zip && !/\d{5}(?:-\d{4})?$/.test(address)) fullAddress = `${address} ${zip}`
    } else {
      const streetAndCity = locality?.toLowerCase() === city.toLowerCase()
        ? address
        : [address, city].filter(Boolean).join(', ')
      fullAddress = `${streetAndCity}, TX${zip ? ` ${zip}` : ''}`
    }
  }

  return {
    clinic_id: clinic.id,
    clinic_name: clinic.name,
    city: city.toLowerCase().replace(/\s+/g, '-'),
    clinic_address: fullAddress,
  }
}

export function isClinicId(value: unknown): value is string | number {
  return (typeof value === 'string' && value.trim().length > 0)
    || (typeof value === 'number' && Number.isSafeInteger(value))
}
