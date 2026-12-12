import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { AuthForm } from '@/components/auth-form'

export const metadata: Metadata = {
  title: 'Criar conta',
  description: 'Crie sua conta gratuita no ObraFácil.',
}

export default function CreateAccountPage() {
  return (
    <AppShell>
      <AppHeader subtitle={<span className="block text-label-sm text-muted-foreground">Novo cadastro</span>} />
      <AuthForm mode="register" />
    </AppShell>
  )
}
