'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getCurrentUser, logout, subscribeToAuth, type ObraFacilUser } from '@/lib/firebase'

export function AccountPanel() {
  const [user, setUser] = useState<ObraFacilUser | null>(null)

  useEffect(() => {
    const update = () => setUser(getCurrentUser())
    update()
    return subscribeToAuth(update)
  }, [])

  if (!user) {
    return (
      <main className="flex flex-1 flex-col gap-5 px-4 py-6">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-headline text-foreground">Minha conta</h1>
          <p className="text-body text-muted-foreground">Entre ou crie uma conta para acompanhar seus serviços e orçamentos.</p>
        </div>
        <Link href="/login" className="flex min-h-12 items-center justify-center rounded-full bg-primary px-5 text-label text-primary-foreground">Entrar</Link>
        <Link href="/criar-conta" className="flex min-h-12 items-center justify-center rounded-full border border-primary px-5 text-label text-primary">Criar minha conta</Link>
        <section className="rounded-lg border border-border bg-surface-low p-4">
          <h2 className="font-display text-title text-foreground">É profissional autônomo?</h2>
          <p className="mt-1 text-body text-muted-foreground">Cadastre seu perfil profissional para aparecer para clientes.</p>
          <Link href="/cadastro" className="mt-3 inline-flex text-label text-primary underline">Cadastro de profissional</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="flex flex-1 flex-col gap-5 px-4 py-6">
      <h1 className="font-display text-headline text-foreground">Minha conta</h1>
      <section className="flex items-center gap-4 rounded-lg border border-border bg-surface-low p-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary font-display text-headline-md text-primary-foreground">{(user.displayName || user.email).slice(0, 1).toUpperCase()}</div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-title text-foreground">{user.displayName}</h2>
          <p className="truncate text-body text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-label-sm text-success">Conta conectada</p>
        </div>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-title text-foreground">Seus dados</h2>
        <p className="mt-2 text-body text-muted-foreground">Seu perfil está vinculado ao Firebase Authentication e ao Cloud Firestore.</p>
      </section>
      <button onClick={logout} className="min-h-12 rounded-full border border-border bg-surface-low px-5 text-label text-foreground hover:bg-surface-container">Sair da conta</button>
      <Link href="/" className="text-center text-label-sm text-muted-foreground">Voltar ao início</Link>
    </main>
  )
}
