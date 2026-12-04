import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { Icon } from '@/components/icon'
import { InstallPwaButton } from '@/components/install-pwa-button'
import { LocationPicker } from '@/components/location-picker'

export const metadata: Metadata = {
  title: 'Conta',
  description: 'Seus dados, imóvel e preferências de contato.',
}

const settings = [
  { icon: 'home', label: 'Meu imóvel', value: 'Casa · 120m²' },
  { icon: 'chat', label: 'Canal preferido', value: 'WhatsApp' },
  { icon: 'notifications', label: 'Notificações', value: 'Ativadas' },
  { icon: 'verified_user', label: 'Privacidade', value: 'Telefone visível só após contato' },
]

export default function AccountPage() {
  return (
    <AppShell>
      <AppHeader subtitle={<span className="block text-label-sm text-muted-foreground">Minha conta</span>} />
      <main className="flex flex-1 flex-col gap-6 px-4 py-6">
        <section className="flex items-center gap-4 rounded-lg border border-border bg-surface-low p-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary font-display text-headline-md text-primary-foreground">
            AS
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-title text-foreground">Ana Souza</h1>
            <p className="font-mono text-mono-sm tabular-nums text-muted-foreground">(11) 99876-5432</p>
            <LocationPicker />
          </div>
        </section>

        <section aria-labelledby="prefs-heading" className="flex flex-col gap-2">
          <h2 id="prefs-heading" className="font-display text-title text-foreground">
            Preferências
          </h2>
          <ul className="flex flex-col overflow-hidden rounded-lg border border-border">
            {settings.map((s) => (
              <li
                key={s.label}
                className="flex items-center gap-4 border-b border-border bg-surface p-4 last:border-b-0"
              >
                <Icon name={s.icon} size={20} className="text-primary" />
                <div className="flex flex-1 flex-col">
                  <span className="text-label text-foreground">{s.label}</span>
                  <span className="text-body text-muted-foreground">{s.value}</span>
                </div>
                <Icon name="chevron_right" size={20} className="text-outline" />
              </li>
            ))}
          </ul>
        </section>

        <section className="flex items-center justify-between gap-4 rounded-lg bg-primary-container p-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-title text-on-primary-container">Use como aplicativo</h2>
            <p className="text-pretty text-body text-on-primary-container">
              Instale na tela inicial e acesse mesmo com sinal fraco na obra.
            </p>
          </div>
          <InstallPwaButton />
        </section>

        <a
          href="mailto:suporte@obrafacil.app"
          className="flex items-center justify-center gap-2 rounded-full border border-border bg-surface-low py-3 text-label text-foreground hover:bg-surface-container"
        >
          <Icon name="help" size={18} />
          Central de ajuda
        </a>
      </main>
    </AppShell>
  )
}
