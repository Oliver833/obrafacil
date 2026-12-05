'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/icon'
import { neighborhoods } from '@/lib/data'
import { useLocation } from '@/lib/stores'
import { cn } from '@/lib/utils'

export function LocationText() {
  const { location, gps } = useLocation()
  return (
    <span className="block text-label-sm text-muted-foreground">
      {location}
      {gps.status === 'tracking' && (
        <span className="ml-1 inline-flex items-center gap-0.5 text-primary">
          <Icon name="my_location" size={12} filled />
        </span>
      )}
    </span>
  )
}

const statusLabels: Record<string, string> = {
  idle: 'Usar minha localização',
  unsupported: 'GPS não disponível neste navegador',
  locating: 'Buscando sua localização…',
  tracking: 'Localização em tempo real ativa',
  denied: 'Permissão de localização negada',
  error: 'Não foi possível obter sua localização',
}

function GpsStatus({ tracking, error }: { tracking: boolean; error: boolean }) {
  return (
    <Icon
      name={tracking ? 'check_circle' : 'error'}
      size={16}
      className={cn(tracking ? 'text-success' : 'text-destructive')}
    />
  )
}

export function LocationPicker() {
  const { location, setLocation, gps, useGps, useManual } = useLocation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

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

  const tracking = gps.status === 'tracking'
  const busy = gps.status === 'locating'
  const failed = gps.status === 'denied' || gps.status === 'error' || gps.status === 'unsupported'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Localização: ${location}. Alterar`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 text-label-sm text-muted-foreground hover:text-primary"
      >
        <Icon
          name={busy ? 'progress_activity' : tracking ? 'my_location' : 'location_on'}
          size={14}
          className={cn('text-primary', busy && 'animate-spin')}
        />
        <span>{location}</span>
        <Icon name="expand_more" size={14} />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Escolha a localização"
          className="absolute left-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-lg"
        >
          <button
            type="button"
            onClick={tracking ? useManual : useGps}
            className={cn(
              'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-body hover:bg-surface-low',
              tracking ? 'text-primary' : 'text-foreground',
            )}
          >
            <span className="flex flex-col">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="my_location" size={16} filled={tracking} className="text-primary" />
                {statusLabels[gps.status] ?? statusLabels.idle}
              </span>
              {tracking && gps.accuracy !== null && (
                <span className="text-label-sm text-muted-foreground">
                  Precisão de {gps.accuracy} m
                </span>
              )}
              {failed && (
                <span className="text-label-sm text-muted-foreground">
                  {gps.status === 'denied'
                    ? 'Ative a permissão nas configurações do navegador ou escolha abaixo.'
                    : 'Você pode escolher o bairro manualmente abaixo.'}
                </span>
              )}
            </span>
            {(tracking || failed) && (
              <GpsStatus tracking={tracking} error={failed} />
            )}
          </button>
          <div className="mx-3 my-1 border-t border-border" />
          <ul role="listbox" aria-label="Escolha o bairro">
            {neighborhoods.map((n) => (
              <li key={n} role="option" aria-selected={n === location}>
                <button
                  type="button"
                  onClick={() => {
                    useManual()
                    setLocation(n)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-body hover:bg-surface-low',
                    n === location ? 'text-primary' : 'text-foreground',
                  )}
                >
                  {n}
                  {n === location && <Icon name="check" size={16} />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
