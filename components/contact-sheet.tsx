'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/icon'
import type { ContactChannel, Provider } from '@/lib/data'
import { useQuotes } from '@/lib/stores'

const GENERIC_TARGET = 'Empresas e autônomos da região'

const channelOptions: { value: ContactChannel; label: string; reply: string }[] = [
  { value: 'whatsapp', label: 'WhatsApp (mais rápido)', reply: 'WhatsApp' },
  { value: 'ligacao', label: 'Ligação telefônica', reply: 'ligação' },
  { value: 'mensagem', label: 'Mensagem pelo PWA', reply: 'mensagem' },
]

const fieldClass =
  'w-full rounded-lg border border-border bg-surface-low px-4 py-2 text-body text-foreground placeholder:text-outline focus:border-primary focus:outline-none'

type ContactSheetProps = {
  open: boolean
  provider: Provider | null
  serviceHint?: string
  onClose: () => void
}

export function ContactSheet({ open, provider, serviceHint, onClose }: ContactSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { addQuote } = useQuotes()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setSent(false)
      setError(null)
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const target = String(form.get('target') ?? '').trim() || GENERIC_TARGET
    const channel = String(form.get('channel')) as ContactChannel
    const phone = String(form.get('phone') ?? '').trim()

    if (phone.replace(/\D/g, '').length < 10) {
      setError('Informe um telefone com DDD, por exemplo (11) 99999-9999.')
      return
    }

    const reply = channelOptions.find((c) => c.value === channel)?.reply ?? 'mensagem'
    addQuote({
      id: crypto.randomUUID(),
      providerName: target,
      kindLabel: provider ? (provider.kind === 'empresa' ? 'Empresa' : 'Autônomo') : 'Vários',
      service: serviceHint ?? provider?.specialty ?? 'Serviço residencial',
      status: 'aguardando',
      price: 'A combinar',
      message: `Pedido enviado agora. Previsão de retorno por ${reply} ainda hoje.`,
      phone: provider?.phone ?? phone,
      channel,
    })
    setError(null)
    setSent(true)
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      aria-labelledby="contact-title"
      className="mx-auto mb-0 mt-auto w-full max-w-md bg-transparent p-0 backdrop:bg-foreground/40"
    >
      <div className="flex flex-col gap-4 rounded-t-xl border-t border-border bg-surface p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h2 id="contact-title" className="font-display text-headline-md text-foreground">
            Entrar em contato
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-surface-low text-foreground hover:bg-surface-container"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-col gap-4">
            <div role="status" className="flex flex-col gap-2 rounded-lg bg-success-container p-4 text-on-success-container">
              <p className="font-display text-title">Contato enviado!</p>
              <p className="text-body">
                Sua solicitação foi encaminhada e você receberá retorno pelo canal escolhido.
              </p>
            </div>
            <Link
              href="/orcamentos"
              className="flex min-h-11 w-full items-center justify-center rounded-full bg-primary text-label text-primary-foreground hover:opacity-90"
            >
              Ver em Orçamentos
            </Link>
          </div>
        ) : (
          <form
            key={provider?.id ?? 'generic'}
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-1">
              <label htmlFor="contact-target" className="text-label-sm text-muted-foreground">
                Empresa ou autônomo
              </label>
              <input
                id="contact-target"
                name="target"
                type="text"
                defaultValue={provider?.name ?? GENERIC_TARGET}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="contact-channel" className="text-label-sm text-muted-foreground">
                Canal de retorno
              </label>
              <select id="contact-channel" name="channel" defaultValue="whatsapp" className={fieldClass}>
                {channelOptions.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="contact-phone" className="text-label-sm text-muted-foreground">
                Seu WhatsApp ou telefone
              </label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(11) 99999-9999"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'contact-phone-error' : undefined}
                className={fieldClass}
                autoFocus
              />
              {error && (
                <p id="contact-phone-error" className="text-label-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="min-h-11 w-full rounded-full bg-primary text-label text-primary-foreground hover:opacity-90"
            >
              Enviar contato agora
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}
