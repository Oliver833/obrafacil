import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { AuthForm } from '@/components/auth-form'

export const metadata: Metadata = {
  title: 'Login',
  description: 'Entre na sua conta ObraFácil.',
}

export default function LoginPage() {
  return (
    <AppShell>
      <AppHeader subtitle={<span className="block text-label-sm text-muted-foreground">Acesse sua conta</span>} />
      <AuthForm mode="login" />
    </AppShell>
  )
}
