'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { ContactSheet } from '@/components/contact-sheet'
import { Icon } from '@/components/icon'
import { LocationPicker } from '@/components/location-picker'
import { ProviderCard } from '@/components/provider-card'
import { useLocation } from '@/lib/stores'
import {
  categories,
  type CategoryId,
  type PropertyType,
  type Provider,
  type ProviderKind,
} from '@/lib/data'
import { cn } from '@/lib/utils'

type ProvidersBrowserProps = {
  initialCategory: CategoryId | null
  property: PropertyType | null
}

const kindFilters: { value: ProviderKind | 'todos'; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'empresa', label: 'Empresas' },
  { value: 'autonomo', label: 'Autônomos' },
]

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function ProvidersBrowser({ initialCategory, property }: ProvidersBrowserProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryId | null>(initialCategory)
  const [kind, setKind] = useState<ProviderKind | 'todos'>('todos')
  const [activeProperty, setActiveProperty] = useState<PropertyType | null>(property)
  const [contactOpen, setContactOpen] = useState(false)
  const [selected, setSelected] = useState<Provider | null>(null)
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [radiusKm, setRadiusKm] = useState<number | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const { coords, location } = useLocation()
  // Arredonda (~1 km) para não refazer a busca a cada pequena mudança do GPS.
  const lat = Math.round(coords.lat * 100) / 100
  const lng = Math.round(coords.lng * 100) / 100

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setLoadError(null)
    const params = new URLSearchParams({ lat: String(lat), lng: String(lng) })
    if (category) params.set('categoria', category)

    fetch(`/api/empresas?${params}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Erro ao buscar profissionais.')
        setProviders(data.providers ?? [])
        setRadiusKm(data.radiusKm ?? null)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setProviders([])
        setLoadError(err.message || 'Erro ao buscar profissionais.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [lat, lng, category, reloadKey])

  const results = useMemo(() => {
    const q = normalize(query.trim())
    return providers.filter((p) => {
      if (category && !p.categories.includes(category)) return false
      if (kind !== 'todos' && p.kind !== kind) return false
      if (activeProperty && !p.serves.includes(activeProperty)) return false
      if (!q) return true
      return normalize(`${p.name} ${p.specialty} ${p.description} ${p.area}`).includes(q)
    })
  }, [providers, query, category, kind, activeProperty])

  const categoryLabel = categories.find((c) => c.id === category)?.label

  const openContact = (provider: Provider | null) => {
    setSelected(provider)
    setContactOpen(true)
  }

  const chipClass = (active: boolean) =>
    cn(
      'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-4 py-1 text-label-sm transition-colors duration-100',
      active
        ? 'border-primary bg-primary text-primary-foreground'
        : 'border-border bg-surface-low text-foreground hover:bg-surface-container',
    )

  return (
    <>
      <AppHeader
        subtitle={<LocationPicker />}
        action={
          <Link
            href="/"
            aria-label="Voltar para escolha de serviço"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-surface-low text-foreground hover:bg-surface-container"
          >
            <Icon name="arrow_back" size={20} />
          </Link>
        }
      >
        <div className="relative">
          <label htmlFor="provider-search" className="sr-only">
            Buscar empresas e autônomos
          </label>
          <Icon
            name="search"
            size={20}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-outline"
          />
          <input
            id="provider-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar empresas e autônomos..."
            className="h-10 w-full rounded-full border border-border bg-surface-low pl-12 pr-4 text-body text-foreground placeholder:text-outline focus:border-primary focus:outline-none"
          />
        </div>
        <div role="group" aria-label="Filtrar por categoria" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          <button
            type="button"
            aria-pressed={category === null}
            onClick={() => setCategory(null)}
            className={chipClass(category === null)}
          >
            Todas
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(category === c.id ? null : c.id)}
              className={chipClass(category === c.id)}
            >
              <Icon name={c.icon} size={14} />
              {c.label}
            </button>
          ))}
        </div>
      </AppHeader>

      <main className="flex flex-1 flex-col gap-4 px-4 py-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-headline-md text-foreground">
              {categoryLabel ? `${categoryLabel} na região` : 'Disponíveis na região'}
            </h1>
            <span className="font-mono text-mono-sm tabular-nums text-muted-foreground" aria-live="polite">
              {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="radiogroup"
              aria-label="Tipo de prestador"
              className="inline-flex rounded-full border border-border bg-surface-low p-1"
            >
              {kindFilters.map((k) => (
                <button
                  key={k.value}
                  type="button"
                  role="radio"
                  aria-checked={kind === k.value}
                  onClick={() => setKind(k.value)}
                  className={cn(
                    'rounded-full px-3 py-1 text-label-sm transition-colors duration-100',
                    kind === k.value
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {k.label}
                </button>
              ))}
            </div>
            {activeProperty && (
              <button
                type="button"
                onClick={() => setActiveProperty(null)}
                aria-label={`Remover filtro ${activeProperty === 'casa' ? 'Casa' : 'Apartamento'}`}
                className="inline-flex items-center gap-1 rounded-full bg-primary-container px-3 py-1 text-label-sm text-on-primary-container"
              >
                <Icon name={activeProperty === 'casa' ? 'home' : 'apartment'} size={14} />
                {activeProperty === 'casa' ? 'Casa' : 'Apartamento'}
                <Icon name="close" size={14} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div role="status" className="flex flex-col items-center gap-2 py-10 text-center">
            <Icon name="progress_activity" size={28} className="animate-spin text-primary" />
            <p className="text-body text-muted-foreground">Buscando profissionais perto de {location}…</p>
          </div>
        ) : loadError ? (
          <div role="alert" className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface-low px-6 py-10 text-center">
            <Icon name="cloud_off" size={32} className="text-outline" />
            <p className="font-display text-title text-foreground">Não foi possível buscar agora</p>
            <p className="text-pretty text-body text-muted-foreground">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="rounded-full bg-primary px-4 py-2 text-label text-primary-foreground hover:opacity-90"
            >
              Tentar novamente
            </button>
          </div>
        ) : results.length > 0 ? (
          <>
            {radiusKm !== null && (
              <p className="text-label-sm text-muted-foreground">
                Mostrando resultados em até {radiusKm} km de {location}.
              </p>
            )}
            <div className="grid grid-cols-1 gap-4">
              {results.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} onContact={openContact} />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-surface-low px-6 py-10 text-center">
            <Icon name="search_off" size={32} className="text-outline" />
            <p className="font-display text-title text-foreground">Nenhum profissional encontrado</p>
            <p className="text-pretty text-body text-muted-foreground">
              Tente outra categoria ou peça um orçamento para vários profissionais da região.
            </p>
            <Link href="/cadastro" className="text-label text-primary underline-offset-4 hover:underline">
              É profissional autônomo? Cadastre-se
            </Link>
          </div>
        )}
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-10 mx-auto flex max-w-md justify-end px-4">
        <button
          type="button"
          onClick={() => openContact(null)}
          className="pointer-events-auto flex items-center gap-2 rounded-full bg-primary px-6 py-4 text-label text-primary-foreground shadow-lg transition-opacity duration-100 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Icon name="request_quote" size={20} />
          Pedir orçamento
        </button>
      </div>

      <ContactSheet
        open={contactOpen}
        provider={selected}
        serviceHint={selected ? undefined : categoryLabel ? `Serviço de ${categoryLabel.toLowerCase()}` : undefined}
        onClose={() => setContactOpen(false)}
      />
    </>
  )
}
