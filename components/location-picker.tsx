'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/icon'
import { neighborhoods } from '@/lib/data'
import { useLocation } from '@/lib/stores'
import { cn } from '@/lib/utils'

export function LocationText() {
  const { location } = useLocation()
  return <span className="block text-label-sm text-muted-foreground">{location}</span>
}

export function LocationPicker() {
  const { location, setLocation } = useLocation()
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
        <Icon name="location_on" size={14} className="text-primary" />
        <span>{location}</span>
        <Icon name="expand_more" size={14} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Escolha o bairro"
          className="absolute left-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-lg"
        >
          {neighborhoods.map((n) => (
            <li key={n} role="option" aria-selected={n === location}>
              <button
                type="button"
                onClick={() => {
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
      )}
    </div>
  )
}
