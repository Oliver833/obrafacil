import type { Coords } from '@/lib/data'

const EARTH_RADIUS_KM = 6371

export function distanceKm(a: Coords, b: Coords) {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

const kmFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export function formatDistance(km: number) {
  if (km < 1) return `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m`
  return `${kmFormatter.format(km)} km`
}
