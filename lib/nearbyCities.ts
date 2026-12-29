export type CityLocation = {
  city_name: string
  city_slug: string
  latitude?: number | string | null
  longitude?: number | string | null
}

function coordinates(city: CityLocation): [number, number] | null {
  if (city.latitude === null || city.latitude === undefined || city.latitude === '' || city.longitude === null || city.longitude === undefined || city.longitude === '') return null
  const lat = Number(city.latitude), lng = Number(city.longitude)
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null
}

export function getNearbyCities<T extends CityLocation>(cities: T[], currentSlug: string, limit = 8): (T & { distance: number })[] {
  const current = cities.find(city => city.city_slug === currentSlug)
  const origin = current && coordinates(current)
  if (!origin) return []
  const radians = (degrees: number) => degrees * Math.PI / 180
  return cities.flatMap(city => {
    const location = coordinates(city)
    if (city.city_slug === currentSlug || !location) return []
    const a = Math.sin(radians(location[0] - origin[0]) / 2) ** 2
      + Math.cos(radians(origin[0])) * Math.cos(radians(location[0])) * Math.sin(radians(location[1] - origin[1]) / 2) ** 2
    const distance = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)))
    return distance < 100 ? [{ ...city, distance }] : []
  }).sort((a, b) => a.distance - b.distance).slice(0, limit)
}
