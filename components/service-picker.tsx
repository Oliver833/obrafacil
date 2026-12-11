'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Icon } from '@/components/icon'
import { propertyOptions, trades, type PropertyType } from '@/lib/data'
import { cn } from '@/lib/utils'

const focusRing =
  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary'

export function ServicePicker() {
  const [property, setProperty] = useState<PropertyType>('casa')
  const [tradeName, setTradeName] = useState(trades[0].name)

  const visibleTrades = trades.filter((t) => t.availableFor.includes(property))
  const selectedTrade = visibleTrades.find((t) => t.name === tradeName) ?? visibleTrades[0]
  const propertyLabel = property === 'casa' ? 'Casa' : 'Apartamento'

  const changeProperty = (next: PropertyType) => {
    setProperty(next)
    const stillAvailable = trades.find((t) => t.name === tradeName)?.availableFor.includes(next)
    if (!stillAvailable) setTradeName(trades[0].name)
  }

  const href = `/profissionais?categoria=${selectedTrade.category}&imovel=${property}`

  return (
    <main className="flex flex-1 flex-col gap-8 px-4 py-6">
      <section aria-labelledby="hero-heading" className="flex flex-col gap-1">
        <h1 id="hero-heading" className="text-balance font-display text-display text-foreground">
          O que você precisa para o seu imóvel?
        </h1>
        <p className="text-pretty text-body text-muted-foreground">
          Separe por Casa ou Apartamento e escolha o profissional para entrar em contato direto.
        </p>
      </section>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-display text-title text-foreground">1. Tipo de imóvel</legend>
        <div className="grid grid-cols-2 items-stretch gap-2">
          {propertyOptions.map((option) => {
            const active = option.id === property
            return (
              <label
                key={option.id}
                className={cn(
                  'flex h-full cursor-pointer flex-col items-start gap-1 rounded-lg border p-4 text-left transition-colors duration-100',
                  focusRing,
                  active
                    ? 'border-primary bg-primary-container'
                    : 'border-border bg-surface-low hover:border-primary',
                )}
              >
                <input
                  type="radio"
                  name="property"
                  value={option.id}
                  checked={active}
                  onChange={() => changeProperty(option.id)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full',
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border bg-surface text-primary',
                  )}
                >
                  <Icon name={option.icon} size={20} />
                </span>
                <span
                  className={cn(
                    'font-display text-title',
                    active ? 'text-on-primary-container' : 'text-foreground',
                  )}
                >
                  {option.label}
                </span>
                <span
                  className={cn(
                    'text-pretty text-label-sm',
                    active ? 'text-on-primary-container' : 'text-muted-foreground',
                  )}
                >
                  {option.description}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <legend className="float-left font-display text-title text-foreground">
            2. Escolha o tipo de serviço
          </legend>
          <span className="text-label-sm text-primary" aria-live="polite">
            Para {propertyLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {visibleTrades.map((trade) => {
            const active = trade.name === selectedTrade.name
            return (
              <label
                key={trade.name}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-4 rounded-lg border p-4 text-left transition-colors duration-100',
                  focusRing,
                  active ? 'border-primary bg-surface' : 'border-border bg-surface-low hover:border-primary',
                )}
              >
                <input
                  type="radio"
                  name="trade"
                  value={trade.name}
                  checked={active}
                  onChange={() => setTradeName(trade.name)}
                  className="sr-only"
                />
                <span className="flex items-center gap-4">
                  <span
                    className={cn(
                      'flex size-11 shrink-0 items-center justify-center rounded-lg',
                      active
                        ? 'bg-primary-container text-on-primary-container'
                        : 'border border-border bg-surface text-primary',
                    )}
                  >
                    <Icon name={trade.icon} size={22} />
                  </span>
                  <span className="flex flex-col">
                    <span className="font-display text-title text-foreground">{trade.name}</span>
                    <span className="text-body text-muted-foreground">{trade.description}</span>
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 font-mono text-mono-sm tabular-nums',
                    active ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {trade.count} ativos
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <Link
        href={href}
        className="flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-6 py-2 text-label text-primary-foreground transition-opacity duration-100 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Ver {selectedTrade.name} ({propertyLabel}) perto de você
      </Link>

      <Link
        href="/cadastro"
        className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface-low p-4 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span className="flex flex-col">
          <span className="font-display text-title text-foreground">Você é profissional autônomo?</span>
          <span className="text-body text-muted-foreground">Cadastre-se e receba pedidos de clientes da sua região.</span>
        </span>
        <Icon name="chevron_right" size={20} className="text-outline" />
      </Link>
    </main>
  )
}
