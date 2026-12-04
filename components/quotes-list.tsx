'use client'

import Link from 'next/link'
import { Icon } from '@/components/icon'
import { phoneDigits, type Quote, type QuoteStatus } from '@/lib/data'
import { useQuotes } from '@/lib/stores'
import { cn } from '@/lib/utils'

const statusStyles: Record<QuoteStatus, { label: string; className: string }> = {
  respondido: { label: 'Respondido', className: 'bg-success-container text-on-success-container' },
  agendada: { label: 'Visita agendada', className: 'bg-primary-container text-on-primary-container' },
  aguardando: { label: 'Aguardando', className: 'bg-secondary-container text-on-secondary-container' },
}

function QuoteAction({ quote }: { quote: Quote }) {
  const digits = phoneDigits(quote.phone)
  const base =
    'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-label transition-opacity duration-100 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

  if (quote.channel === 'whatsapp') {
    return (
      <a
        href={`https://wa.me/55${digits}`}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(base, 'bg-primary text-primary-foreground')}
      >
        <Icon name="chat" size={18} />
        Abrir WhatsApp
      </a>
    )
  }
  if (quote.channel === 'ligacao') {
    return (
      <a href={`tel:+55${digits}`} className={cn(base, 'border border-primary bg-surface text-primary')}>
        <Icon name="call" size={18} />
        Ligar agora
      </a>
    )
  }
  return (
    <a
      href={`sms:+55${digits}`}
      className={cn(base, 'border border-border bg-surface-low text-foreground hover:bg-surface-container')}
    >
      <Icon name="sms" size={18} />
      Enviar mensagem
    </a>
  )
}

export function QuotesList() {
  const { quotes } = useQuotes()

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 py-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-headline text-foreground">Pedidos enviados</h1>
        <p className="text-pretty text-body text-muted-foreground">
          Respostas de empresas e autônomos com contato direto.
        </p>
      </div>

      {quotes.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-surface-low px-6 py-10 text-center">
          <Icon name="assignment" size={32} className="text-outline" />
          <p className="font-display text-title text-foreground">Nenhum pedido ainda</p>
          <Link href="/" className="text-label text-primary underline-offset-4 hover:underline">
            Escolher um serviço
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {quotes.map((quote) => {
            const status = statusStyles[quote.status]
            return (
              <li key={quote.id}>
                <article className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-title text-foreground">{quote.providerName}</p>
                      <p className="text-body text-muted-foreground">
                        {quote.kindLabel} · {quote.service}
                      </p>
                    </div>
                    <span className={cn('shrink-0 rounded-full px-2 py-1 text-label-sm', status.className)}>
                      {status.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-low p-4">
                    <span className="text-label-sm text-muted-foreground">Orçamento</span>
                    <span className="font-mono text-mono tabular-nums text-foreground">{quote.price}</span>
                  </div>
                  <p className="text-pretty text-body text-muted-foreground">{quote.message}</p>
                  <QuoteAction quote={quote} />
                </article>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
