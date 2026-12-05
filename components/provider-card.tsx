import Image from 'next/image'
import { Icon } from '@/components/icon'
import type { Provider } from '@/lib/data'
import { cn } from '@/lib/utils'

type ProviderCardProps = {
  provider: Provider
  distance?: string
  onContact: (provider: Provider) => void
}

export function ProviderCard({ provider, distance, onContact }: ProviderCardProps) {
  const isCompany = provider.kind === 'empresa'

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div className="relative h-44 w-full">
        <Image
          src={provider.image}
          alt={provider.imageAlt}
          fill
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <header className="flex flex-col items-start gap-1">
          <div className="flex w-full items-center justify-between gap-1">
            <span
              className={cn(
                'whitespace-nowrap rounded-full px-2 py-1 text-label-sm',
                isCompany
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-secondary-container text-on-secondary-container',
              )}
            >
              {isCompany ? 'Empresa' : 'Autônomo'}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-mono-sm tabular-nums text-secondary">
              <span className="sr-only">Avaliação </span>
              {provider.rating}
              <Icon name="star" size={14} filled />
            </span>
          </div>
          <div className="w-full">
            <h3 className="font-display text-title text-foreground">{provider.name}</h3>
            <p className="text-body text-muted-foreground">{provider.specialty}</p>
          </div>
        </header>
        <div className="flex flex-col gap-1">
          <p className="text-pretty text-body text-muted-foreground">{provider.description}</p>
          <p className="font-mono text-mono-sm tabular-nums text-foreground">
            {provider.phone} · {provider.area}
          </p>
          {distance && (
            <p className="inline-flex items-center gap-1 text-label-sm text-primary">
              <Icon name="near_me" size={14} />
              <span>
                <span className="sr-only">Distância: </span>
                {distance} de você
              </span>
            </p>
          )}
        </div>
        <footer className="flex items-center justify-between gap-2 border-t border-border pt-2">
          <span
            className={cn(
              'text-label-sm',
              provider.highlightTone === 'success' ? 'text-success' : 'text-muted-foreground',
            )}
          >
            {provider.highlight}
          </span>
          <button
            type="button"
            onClick={() => onContact(provider)}
            aria-label={`Contatar ${provider.name}`}
            className="rounded-full bg-primary px-4 py-2 text-label text-primary-foreground transition-opacity duration-100 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Contatar
          </button>
        </footer>
      </div>
    </article>
  )
}
