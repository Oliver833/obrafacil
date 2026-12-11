'use client'

import { useEffect } from 'react'
import { resumeLocationTracking } from '@/lib/stores'

export function LocationTracker() {
  useEffect(() => {
    resumeLocationTracking()
  }, [])

  return null
}
