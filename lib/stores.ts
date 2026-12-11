'use client'

import { useCallback, useSyncExternalStore } from 'react'
import useSWR from 'swr'
import {
  distanceKm,
  initialQuotes,
  nearestNeighborhood,
  neighborhoods,
  type Quote,
} from '@/lib/data'

export type GpsState = {
  status: 'idle' | 'unsupported' | 'prompt' | 'locating' | 'tracking' | 'denied' | 'error'
  accuracy: number | null
  errorMessage: string | null
  coords: { lat: number; lng: number } | null
}

type LocationState = {
  location: string
  gps: GpsState
}

const defaultGpsState: GpsState = {
  status: 'idle',
  accuracy: null,
  errorMessage: null,
  coords: null,
}

export function useQuotes() {
  const { data, mutate } = useSWR<Quote[]>('obrafacil:quotes', null, {
    fallbackData: initialQuotes,
  })
  const quotes = data ?? initialQuotes

  const addQuote = (quote: Quote) => mutate([quote, ...quotes], { revalidate: false })

  return { quotes, addQuote }
}

/* -------------------------------------------------------------------------- */
/* Localização em tempo real                                                   */
/*                                                                            */
/* O watchPosition vive em um store de módulo (não em um componente), então    */
/* continua ativo ao navegar entre páginas e todos os componentes enxergam o   */
/* mesmo estado.                                                               */
/* -------------------------------------------------------------------------- */

const GPS_FLAG_KEY = 'obrafacil:gps-enabled'
const GEOCODE_MIN_MOVE_KM = 0.3
const KNOWN_AREA_MAX_KM = 15

const serverState: LocationState = { location: neighborhoods[0], gps: defaultGpsState }
let state: LocationState = serverState
const listeners = new Set<() => void>()

let watchId: number | null = null
let lastGeocoded: { lat: number; lng: number } | null = null
let geocodeController: AbortController | null = null

function emit() {
  listeners.forEach((l) => l())
}

function setState(patch: Partial<LocationState>) {
  state = { ...state, ...patch }
  emit()
}

function setGps(patch: Partial<GpsState>) {
  setState({ gps: { ...state.gps, ...patch } })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return state
}

function getServerSnapshot() {
  return serverState
}

function readFlag() {
  try {
    return window.localStorage.getItem(GPS_FLAG_KEY) === '1'
  } catch {
    return false
  }
}

function writeFlag(on: boolean) {
  try {
    if (on) window.localStorage.setItem(GPS_FLAG_KEY, '1')
    else window.localStorage.removeItem(GPS_FLAG_KEY)
  } catch {
    // armazenamento indisponível: ignora
  }
}

async function reverseGeocode(lat: number, lng: number, signal: AbortSignal): Promise<string | null> {
  const url =
    'https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&accept-language=pt-BR' +
    `&lat=${lat}&lon=${lng}`
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) return null
  const data = (await res.json()) as { address?: Record<string, string> }
  const a = data.address
  if (!a) return null
  const district = a.suburb || a.neighbourhood || a.city_district || a.quarter || a.residential
  const city = a.city || a.town || a.village || a.municipality || a.county
  if (district && city) return `${district}, ${city}`
  return district || city || null
}

function fallbackLabel(lat: number, lng: number): string {
  const nearest = nearestNeighborhood(lat, lng)
  if (nearest && distanceKm(lat, lng, nearest.lat, nearest.lng) <= KNOWN_AREA_MAX_KM) {
    return nearest.name
  }
  return 'Localização atual'
}

function updateLocationLabel(lat: number, lng: number) {
  if (
    lastGeocoded &&
    distanceKm(lat, lng, lastGeocoded.lat, lastGeocoded.lng) < GEOCODE_MIN_MOVE_KM
  ) {
    return
  }
  lastGeocoded = { lat, lng }
  geocodeController?.abort()
  const controller = new AbortController()
  geocodeController = controller

  // Mostra algo imediatamente e refina quando o nome real chegar.
  setState({ location: fallbackLabel(lat, lng) })

  reverseGeocode(lat, lng, controller.signal)
    .then((name) => {
      if (name && !controller.signal.aborted && watchId !== null) {
        setState({ location: name })
      }
    })
    .catch(() => undefined)
}

function stopWatching() {
  if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId)
  }
  watchId = null
  geocodeController?.abort()
  geocodeController = null
  lastGeocoded = null
}

function startWatching() {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    setGps({ ...defaultGpsState, status: 'unsupported' })
    return
  }
  if (watchId !== null) return

  const geolocation = navigator.geolocation
  setGps({ ...defaultGpsState, status: 'locating' })

  try {
    watchId = geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords
        setGps({
          status: 'tracking',
          accuracy: Math.round(accuracy),
          errorMessage: null,
          coords: { lat: latitude, lng: longitude },
        })
        updateLocationLabel(latitude, longitude)
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          stopWatching()
          writeFlag(false)
          setGps({ ...defaultGpsState, status: 'denied' })
          return
        }
        // Em falhas temporárias o watch continua e se recupera sozinho.
        setGps({
          status: 'error',
          errorMessage:
            err.code === err.POSITION_UNAVAILABLE
              ? 'Não foi possível obter sua localização agora.'
              : 'A busca demorou demais. Tente novamente.',
        })
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    )
    writeFlag(true)
  } catch {
    setGps({
      ...defaultGpsState,
      status: 'error',
      errorMessage: 'Não foi possível obter sua localização agora.',
    })
  }
}

function stopAndReset() {
  stopWatching()
  writeFlag(false)
  setGps(defaultGpsState)
}

/**
 * Retoma o rastreamento ao abrir o app se o usuário já o ativou antes ou se o
 * navegador já tem a permissão concedida. Nunca dispara o pedido de permissão
 * sozinho: isso só acontece quando o usuário toca em "Usar minha localização".
 */
export function resumeLocationTracking() {
  if (typeof navigator === 'undefined' || !navigator.geolocation || watchId !== null) return
  if (readFlag()) {
    startWatching()
    return
  }
  navigator.permissions
    ?.query({ name: 'geolocation' as PermissionName })
    .then((result) => {
      if (result.state === 'granted') startWatching()
    })
    .catch(() => undefined)
}

export function useLocation() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setLocation = useCallback((value: string) => {
    setState({ location: value })
  }, [])
  const startGps = useCallback(() => startWatching(), [])
  const stopGps = useCallback(() => stopAndReset(), [])

  return {
    location: snapshot.location,
    setLocation,
    gps: snapshot.gps,
    useGps: startGps,
    useManual: stopGps,
  }
}
