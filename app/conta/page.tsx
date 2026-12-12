import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { AccountPanel } from '@/components/account-panel'
import { InstallPwaButton } from '@/components/install-pwa-button'
import { LocationPicker } from '@/components/location-picker'

export const metadata: Metadata = {
  title: 'Minha conta',
  description: 'Seus dados e preferências de contato no ObraFácil.',
}

export default function AccountPage() {
  return (
    <AppShell>
      <AppHeader subtitle={<span className="block text-label-sm text-muted-foreground">Minha conta</span>} />
      <AccountPanel />
      <section className="mx-4 mb-4 flex items-center justify-between gap-4 rounded-lg bg-primary-container p-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-title text-on-primary-container">Use como aplicativo</h2>
          <p className="text-body text-on-primary-container">Instale na tela inicial e acesse mesmo com sinal fraco na obra.</p>
        </div>
        <InstallPwaButton />
      </section>
      <div className="px-4 pb-4"><LocationPicker /></div>
    </AppShell>
  )
}
