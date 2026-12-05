'use client'

import { useCallback, useEffect, useRef } from 'react'
import useSWR from 'swr'
import {
  initialQuotes,
  neighborhoods,
  nearestNeighborhood,
  type Quote,
} from '@/lib/data'

type GpsState = {
  status: 'idle' | 'unsupported' | 'prompt' | 'locating' | 'tracking' | 'denied' | 'error'
  accuracy: number | null
  errorMessage: string | null
}

const defaultGpsState: GpsState = {
  status: 'idle',
  accuracy: null,
  errorMessage: null,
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
  const { data: gps = defaultGpsState, mutate: setGps } = useSWR<GpsState>(
    'obrafacil:gps',
    null,
    { fallbackData: defaultGpsState },
  )
  const watchIdRef = useRef<number | null>(null)
  const setGpsRef = useRef(setGps)
  setGpsRef.current = setGps

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current)
    }
    watchIdRef.current = null
  }, [])

  const startWatching = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsRef.current({ ...defaultGpsState, status: 'unsupported' }, { revalidate: false })
      return
    }
    stopWatching()
    setGpsRef.current(
      { ...defaultGpsState, status: 'locating' },
      { revalidate: false },
    )
    const geolocation = navigator.geolocation
    const fail = (code: number) => {
      watchIdRef.current = null
      if (code === geolocation.PERMISSION_DENIED) {
        setGpsRef.current(
          { status: 'denied', accuracy: null, errorMessage: null },
          { revalidate: false },
        )
        return
      }
      setGpsRef.current(
        {
          status: 'error',
          accuracy: null,
          errorMessage:
            code === geolocation.POSITION_UNAVAILABLE
              ? 'Não foi possível obter sua localização agora.'
              : 'A busca demorou demais. Tente novamente.',
        },
        { revalidate: false },
      )
    }
    try {
      watchIdRef.current = geolocation.watchPosition(
        (pos) => {
          const area = nearestNeighborhood(pos.coords.latitude, pos.coords.longitude)
          if (area) {
            setLocation(area.name, { revalidate: false })
          }
          setGpsRef.current(
            { status: 'tracking', accuracy: Math.round(pos.coords.accuracy), errorMessage: null },
            { revalidate: false },
          )
        },
        (err) => fail(err.code),
        { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 },
      )
    } catch {
      fail(0)
    }
  }, [setLocation, stopWatching])

  const useGps = useCallback(() => {
    startWatching()
  }, [startWatching])

  const useManual = useCallback(() => {
    stopWatching()
    setGpsRef.current(defaultGpsState, { revalidate: false })
  }, [stopWatching])

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [])

  return {
    location: location ?? neighborhoods[0],
    setLocation: (value: string) => setLocation(value, { revalidate: false }),
    gps,
    useGps,
    useManual,
  }
}
