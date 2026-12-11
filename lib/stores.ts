'use client'

import { useCallback, useEffect } from 'react'
import useSWR from 'swr'
import {
  distanceKm,
  initialQuotes,
  neighborhoodAreas,
  neighborhoods,
  nearestNeighborhood,
  type Quote,
} from '@/lib/data'

type GpsState = {
  status: 'idle' | 'unsupported' | 'prompt' | 'locating' | 'tracking' | 'denied' | 'error'
  accuracy: number | null
  errorMessage: string | null
}

export type Coords = { lat: number; lng: number }

const defaultGpsState: GpsState = {
  status: 'idle',
  accuracy: null,
  errorMessage: null,
}

// O rastreamento vive no módulo: não é cancelado ao trocar de página.
let watchId: number | null = null
let autoTried = false
let lastGeocoded: { lat: number; lng: number } | null = null

// Distância máxima para considerar que o usuário está "dentro" de um bairro conhecido.
const KNOWN_AREA_RADIUS_KM = 25

async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&accept-language=pt-BR&lat=${lat}&lon=${lng}`,
    )
    if (!res.ok) return null
    const address = (await res.json()).address ?? {}
    const bairro = address.suburb || address.neighbourhood || address.quarter || address.city_district
    const cidade = address.city || address.town || address.municipality || address.village
    if (bairro && cidade) return `${bairro}, ${cidade}`
    return cidade || bairro || null
  } catch {
    return null
  }
}

export function useQuotes() {
  const { data, mutate } = useSWR<Quote[]>('obrafacil:quotes', null, {
    fallbackData: initialQuotes,
  })
  const quotes = data ?? initialQuotes

  const addQuote = (quote: Quote) => mutate([quote, ...quotes], { revalidate: false })

  return { quotes, addQuote }
}

export function useLocation() {
  const { data: location, mutate: setLocation } = useSWR<string>(
    'obrafacil:location',
    null,
    { fallbackData: neighborhoods[0] },
  )
  const { data: coords, mutate: setCoords } = useSWR<Coords>('obrafacil:coords', null, {
    fallbackData: { lat: neighborhoodAreas[0].lat, lng: neighborhoodAreas[0].lng },
  })
  const { data: gps = defaultGpsState, mutate: setGps } = useSWR<GpsState>(
    'obrafacil:gps',
    null,
    { fallbackData: defaultGpsState },
  )

  const stopWatching = useCallback(() => {
    if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId)
    }
    watchId = null
  }, [])

  const startWatching = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGps({ ...defaultGpsState, status: 'unsupported' }, { revalidate: false })
      return
    }
    stopWatching()
    setGps({ ...defaultGpsState, status: 'locating' }, { revalidate: false })
    const geolocation = navigator.geolocation

    const fail = (code: number) => {
      watchId = null
      if (code === 1 /* PERMISSION_DENIED */) {
        setGps({ status: 'denied', accuracy: null, errorMessage: null }, { revalidate: false })
        return
      }
      setGps(
        {
          status: 'error',
          accuracy: null,
          errorMessage:
            code === 2 /* POSITION_UNAVAILABLE */
              ? 'Não foi possível obter sua localização agora.'
              : 'A busca demorou demais. Tente novamente.',
        },
        { revalidate: false },
      )
    }

    try {
      watchId = geolocation.watchPosition(
        async (pos) => {
          const { latitude: lat, longitude: lng, accuracy } = pos.coords
          setCoords({ lat, lng }, { revalidate: false })
          setGps(
            { status: 'tracking', accuracy: Math.round(accuracy), errorMessage: null },
            { revalidate: false },
          )

          const area = nearestNeighborhood(lat, lng)
          if (area && distanceKm(lat, lng, area.lat, area.lng) <= KNOWN_AREA_RADIUS_KM) {
            setLocation(area.name, { revalidate: false })
            return
          }

          // Fora dos bairros conhecidos: descobre o nome real (só se andou mais de ~300 m).
          if (lastGeocoded && distanceKm(lat, lng, lastGeocoded.lat, lastGeocoded.lng) < 0.3) return
          lastGeocoded = { lat, lng }
          const name = await reverseGeocode(lat, lng)
          setLocation(name ?? 'Sua localização atual', { revalidate: false })
        },
        (err) => fail(err.code),
        { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 },
      )
    } catch {
      fail(0)
    }
  }, [setCoords, setGps, setLocation, stopWatching])

  const useGps = useCallback(() => {
    startWatching()
  }, [startWatching])

  const useManual = useCallback(() => {
    stopWatching()
    lastGeocoded = null
    setGps(defaultGpsState, { revalidate: false })
  }, [setGps, stopWatching])

  // Liga sozinho na primeira abertura, a menos que a permissão já esteja bloqueada.
  useEffect(() => {
    if (autoTried || typeof navigator === 'undefined') return
    autoTried = true
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          if (status.state === 'denied') {
            setGps({ ...defaultGpsState, status: 'denied' }, { revalidate: false })
          } else {
            startWatching()
          }
        })
        .catch(startWatching)
    } else {
      startWatching()
    }
  }, [startWatching, setGps])

  return {
    location: location ?? neighborhoods[0],
    coords: coords ?? { lat: neighborhoodAreas[0].lat, lng: neighborhoodAreas[0].lng },
    setLocation: (value: string) => {
      setLocation(value, { revalidate: false })
      const area = neighborhoodAreas.find((n) => n.name === value)
      if (area) setCoords({ lat: area.lat, lng: area.lng }, { revalidate: false })
    },
    gps,
    useGps,
    useManual,
  }
}
