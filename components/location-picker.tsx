'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/icon'
import { neighborhoods } from '@/lib/data'
import { useLocation, type DeviceLocationStatus } from '@/lib/stores'
import { cn } from '@/lib/utils'

const statusMessages: Partial<Record<DeviceLocationStatus, string>> = {
  denied: 'Permissão negada. Libere a localização nas configurações do navegador.',
  unavailable: 'Não foi possível obter sua localização. Tente novamente.',
  unsupported: 'Este dispositivo não oferece suporte à localização.',
}

export function LocationText() {
  const { location, source, status } = useLocation()
  return (
    <span className="flex items-center gap-1 text-label-sm text-muted-foreground" aria-live="polite">
      {source === 'device' && <Icon name="my_location" size={12} className="text-primary" />}
      {status === 'locating' ? 'Localizando...' : location}
    </span>
  )
}

export function LocationPicker() {
  const { location, source, status, accuracy, setLocation, locateDevice } = useLocation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const locating = status === 'locating'
  const message = statusMessages[status]

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const handleLocate = async () => {
    await locateDevice()
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Localização: ${location}. Alterar`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 text-label-sm text-muted-foreground hover:text-primary"
      >
        <Icon
          name={source === 'device' ? 'my_location' : 'location_on'}
          size={14}
          className={cn('text-primary', locating && 'animate-pulse')}
        />
        <span aria-live="polite">{locating ? 'Localizando...' : location}</span>
        <Icon name="expand_more" size={14} />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Escolher localização"
          className="absolute left-0 top-full z-30 mt-2 w-72 overflow-hidden rounded-lg border border-border bg-surface shadow-lg"
        >
          <div className="flex flex-col gap-2 border-b border-border p-2">
            <button
              type="button"
              onClick={handleLocate}
              disabled={locating}
              className={cn(
                'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left transition-colors duration-100 hover:bg-surface-low disabled:opacity-70',
                source === 'device' ? 'text-primary' : 'text-foreground',
              )}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                <Icon name={locating ? 'progress_activity' : 'my_location'} size={18} className={cn(locating && 'animate-spin')} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-label">{locating ? 'Obtendo localização...' : 'Usar minha localização'}</span>
                <span className="truncate text-label-sm text-muted-foreground">
                  {source === 'device'
                    ? `GPS ativo${accuracy ? ` · precisão de ~${Math.round(accuracy)} m` : ''}`
                    : 'Mostra profissionais mais próximos de você'}
                </span>
              </span>
              {source === 'device' && !locating && <Icon name="check" size={16} className="ml-auto" />}
            </button>
            {message && (
              <p role="alert" className="flex items-start gap-1 px-2 text-label-sm text-destructive">
                <Icon name="error" size={14} className="mt-0.5" />
                {message}
              </p>
            )}
          </div>
          <p className="px-4 pt-2 text-label-sm text-muted-foreground">Ou escolha um bairro</p>
          <ul role="listbox" aria-label="Escolha o bairro" className="py-1">
            {neighborhoods.map((n) => {
              const selected = source === 'manual' && n === location
              return (
                <li key={n} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => {
                      setLocation(n)
                      setOpen(false)
                    }}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 px-4 py-2 text-left text-body hover:bg-surface-low',
                      selected ? 'text-primary' : 'text-foreground',
                    )}
                  >
                    {n}
                    {selected && <Icon name="check" size={16} />}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

let autoDetectAttempted = false

export function DeviceLocationAutoDetect() {
  const { locateDevice } = useLocation()

  useEffect(() => {
    if (autoDetectAttempted || !navigator.permissions?.query) return
    autoDetectAttempted = true
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((result) => {
        if (result.state === 'granted') locateDevice()
      })
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
