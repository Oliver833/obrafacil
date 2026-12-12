'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createAccount, login } from '@/lib/firebase'

type Props = { mode: 'login' | 'register' }
const fieldClass = 'w-full rounded-lg border border-border bg-surface-low px-4 py-3 text-body text-foreground placeholder:text-outline focus:border-primary focus:outline-none'

export function AuthForm({ mode }: Props) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const registering = mode === 'register'

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (registering) await createAccount(name, email, password)
      else await login(email, password)
      router.replace('/conta')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível concluir. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex flex-1 flex-col justify-center gap-6 px-5 py-8">
      <div className="flex flex-col gap-2">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-xl font-bold text-primary-foreground">O</div>
        <h1 className="font-display text-headline text-foreground">{registering ? 'Crie sua conta' : 'Entre na sua conta'}</h1>
        <p className="text-body text-muted-foreground">{registering ? 'Cadastre-se para acompanhar seus serviços e orçamentos no ObraFácil.' : 'Acesse sua conta para continuar usando o ObraFácil.'}</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {registering && <label className="flex flex-col gap-1 text-label-sm text-muted-foreground">Nome completo<input className={fieldClass} value={name} onChange={e => setName(e.target.value)} autoComplete="name" required minLength={2} placeholder="Seu nome" /></label>}
        <label className="flex flex-col gap-1 text-label-sm text-muted-foreground">E-mail<input className={fieldClass} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required placeholder="voce@email.com" /></label>
        <label className="flex flex-col gap-1 text-label-sm text-muted-foreground">Senha<input className={fieldClass} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={registering ? 'new-password' : 'current-password'} required minLength={6} placeholder="Mínimo de 6 caracteres" /></label>
        {error && <p role="alert" className="rounded-lg bg-primary-container p-3 text-body text-on-primary-container">{error}</p>}
        <button type="submit" disabled={loading} className="min-h-12 rounded-full bg-primary px-5 text-label text-primary-foreground hover:opacity-90 disabled:opacity-60">{loading ? 'Aguarde…' : registering ? 'Criar conta' : 'Entrar'}</button>
      </form>
      <p className="text-center text-body text-muted-foreground">{registering ? 'Já tem uma conta? ' : 'Ainda não tem uma conta? '}<Link className="font-semibold text-primary underline" href={registering ? '/login' : '/criar-conta'}>{registering ? 'Fazer login' : 'Criar conta'}</Link></p>
      <Link href="/" className="text-center text-label-sm text-muted-foreground hover:text-foreground">Voltar ao início</Link>
    </main>
  )
}
