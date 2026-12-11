'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Icon } from '@/components/icon'
import { categories } from '@/lib/data'
import { useLocation } from '@/lib/stores'
import { cn } from '@/lib/utils'

const fieldClass =
  'w-full rounded-lg border border-border bg-surface-low px-4 py-2 text-body text-foreground placeholder:text-outline focus:border-primary focus:outline-none'

async function toJpegDataUrl(file: File, maxSide = 800): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.8)
}

export function WorkerSignupForm() {
  const { location } = useLocation()
  const [photo, setPhoto] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const [bairroDefault, cidadeDefault] = location.split(',').map((s) => s.trim())

  const toggle = (id: string) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((c) => c !== id) : [...cur, id]))

  const onPhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setPhotoError(null)
    try {
      setPhoto(await toJpegDataUrl(file))
    } catch {
      setPhoto(null)
      setPhotoError('Não foi possível ler essa foto. Tente tirar outra em JPG ou PNG.')
    }
  }

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (selected.length === 0) return setError('Escolha pelo menos uma especialidade.')
    if (!photo) return setError('Tire uma foto do seu rosto para continuar.')
    if (form.get('consentimento') !== 'on') return setError('É necessário aceitar o uso dos seus dados.')

    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/autonomos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: form.get('nome'),
          documento: form.get('documento'),
          email: form.get('email'),
          telefone: form.get('telefone'),
          cidade: form.get('cidade'),
          bairro: form.get('bairro'),
          categorias: selected,
          foto: photo,
          consentimento: true,
          website: form.get('website'),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? 'Não foi possível enviar o cadastro.')
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar o cadastro.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 py-6">
        <div role="status" className="flex flex-col gap-2 rounded-lg bg-success-container p-4 text-on-success-container">
          <p className="font-display text-title">Cadastro enviado!</p>
          <p className="text-body">
            Recebemos seus dados. Vamos verificar sua identidade e avisar por e-mail quando seu perfil for aprovado.
          </p>
        </div>
        <Link
          href="/"
          className="flex min-h-11 w-full items-center justify-center rounded-full bg-primary text-label text-primary-foreground hover:opacity-90"
        >
          Voltar ao início
        </Link>
      </main>
    )
  }

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-headline text-foreground">Cadastro de profissional autônomo</h1>
        <p className="text-pretty text-body text-muted-foreground">
          Preencha seus dados para aparecer para clientes perto de você. Verificamos a identidade de todos antes de publicar o perfil.
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {/* Campo-armadilha contra robôs */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>
            Site
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <Field label="Nome completo" htmlFor="nome">
          <input id="nome" name="nome" type="text" autoComplete="name" required className={fieldClass} />
        </Field>

        <Field label="Número da identidade (RG)" htmlFor="documento">
          <input id="documento" name="documento" type="text" inputMode="text" autoComplete="off" required className={fieldClass} />
        </Field>

        <Field label="E-mail" htmlFor="email">
          <input id="email" name="email" type="email" autoComplete="email" required className={fieldClass} />
        </Field>

        <Field label="WhatsApp ou telefone" htmlFor="telefone">
          <input
            id="telefone"
            name="telefone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(85) 99999-9999"
            required
            className={fieldClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-2">
          <Field label="Cidade" htmlFor="cidade">
            <input id="cidade" name="cidade" type="text" defaultValue={cidadeDefault ?? ''} key={cidadeDefault} required className={fieldClass} />
          </Field>
          <Field label="Bairro" htmlFor="bairro">
            <input id="bairro" name="bairro" type="text" defaultValue={bairroDefault ?? ''} key={bairroDefault} className={fieldClass} />
          </Field>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-label-sm text-muted-foreground">Suas especialidades</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = selected.includes(c.id)
              return (
                <label
                  key={c.id}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1 rounded-full border px-4 py-1 text-label-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary',
                    active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-surface-low text-foreground',
                  )}
                >
                  <input type="checkbox" checked={active} onChange={() => toggle(c.id)} className="sr-only" />
                  <Icon name={c.icon} size={14} />
                  {c.label}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <span className="text-label-sm text-muted-foreground">Foto do rosto (para reconhecimento)</span>
          <div className="flex items-center gap-4 rounded-lg border border-border bg-surface-low p-4">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="Prévia da sua foto" className="size-20 rounded-full object-cover" />
            ) : (
              <div className="flex size-20 items-center justify-center rounded-full border border-dashed border-border bg-surface">
                <Icon name="face" size={32} className="text-outline" />
              </div>
            )}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="foto"
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-primary bg-surface px-4 text-label text-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary"
              >
                <Icon name="photo_camera" size={18} />
                {photo ? 'Tirar outra foto' : 'Tirar foto'}
                <input
                  id="foto"
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={onPhoto}
                  className="sr-only"
                />
              </label>
              <p className="text-label-sm text-muted-foreground">Rosto de frente, bem iluminado, sem óculos escuros.</p>
            </div>
          </div>
          {photoError && <p className="text-label-sm text-destructive">{photoError}</p>}
        </div>

        <label className="flex items-start gap-2 text-body text-muted-foreground">
          <input type="checkbox" name="consentimento" className="mt-1 size-4 accent-[var(--primary)]" />
          <span className="text-pretty">
            Autorizo o ObraFácil a tratar meu nome, identidade, e-mail, telefone e foto do rosto para verificar minha identidade e divulgar meu perfil a clientes, conforme a LGPD. Posso pedir a exclusão dos meus dados a qualquer momento.
          </span>
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-primary-container p-3 text-body text-on-primary-container">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-12 w-full rounded-full bg-primary text-label text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Enviando…' : 'Enviar cadastro'}
        </button>
      </form>
    </main>
  )
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-label-sm text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}
