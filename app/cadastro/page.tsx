import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { WorkerSignupForm } from '@/components/worker-signup-form'

export const metadata: Metadata = {
  title: 'Cadastro de autônomo',
  description: 'Cadastre-se como profissional autônomo e receba pedidos de clientes perto de você.',
}

export default function SignupPage() {
  return (
    <AppShell>
      <AppHeader subtitle={<span className="block text-label-sm text-muted-foreground">Sou profissional</span>} />
      <WorkerSignupForm />
    </AppShell>
  )
}
