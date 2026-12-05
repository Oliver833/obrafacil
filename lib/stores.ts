'use client'

import useSWR from 'swr'
import { initialQuotes, neighborhoodCoords, neighborhoods, type Coords, type Quote } from '@/lib/data'

export function useQuotes() {
  const { data, mutate } = useSWR<Quote[]>('obrafacil:quotes', null, {
    fallbackData: initialQuotes,
  })
  const quotes = data ?? initialQuotes

  const addQuote = (quote: Quote) => mutate([quote, ...quotes], { revalidate: false })

  return { quotes, addQuote }
}

export type UserLocation = {
  label: string
  coords: Coords
  source: 'manual' | 'device'
  accuracy?: number
}

const defaultLocation: UserLocation = {
  label: neighborhoods[0],
  coords: neighborhoodCoords[neighborhoods[0]],
  source: 'manual',
}

export type DeviceLocationStatus = 'idle' | 'locating' | 'denied' | 'unavailable' | 'unsupported'

export function useLocation() {
  const { data, mutate } = useSWR<UserLocation>('obrafacil:location', null, {
    fallbackData: defaultLocation,
  })
  const { data: status = 'idle', mutate: setStatus } = useSWR<DeviceLocationStatus>(
    'obrafacil:location-status',
    null,
    { fallbackData: 'idle' },
  )
  const current = data ?? defaultLocation

  const setLocation = (label: string) =>
    mutate(
      { label, coords: neighborhoodCoords[label] ?? defaultLocation.coords, source: 'manual' },
      { revalidate: false },
    )

  const locateDevice = () =>
    new Promise<void>((resolve) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        setStatus('unsupported', { revalidate: false })
        return resolve()
      }
      setStatus('locating', { revalidate: false })
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const coords = { lat: position.coords.latitude, lng: position.coords.longitude }
          let label = 'Minha localização'
          try {
            const res = await fetch(`/api/geocode?lat=${coords.lat}&lng=${coords.lng}`)
            const json = (await res.json()) as { label: string | null }
            if (json.label) label = json.label
          } catch {}
          await mutate(
            { label, coords, source: 'device', accuracy: position.coords.accuracy },
            { revalidate: false },
          )
          setStatus('idle', { revalidate: false })
          resolve()
        },
        (error) => {
          setStatus(error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable', {
            revalidate: false,
          })
          resolve()
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 5 * 60 * 1000 },
      )
    })

  return {
    location: current.label,
    coords: current.coords,
    source: current.source,
    accuracy: current.accuracy,
    status,
    setLocation,
    locateDevice,
  }
}
