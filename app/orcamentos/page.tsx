import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { InstallPwaButton } from '@/components/install-pwa-button'
import { QuotesList } from '@/components/quotes-list'

export const metadata: Metadata = {
  title: 'Orçamentos',
  description: 'Acompanhe os pedidos de orçamento enviados para empresas e autônomos.',
}

export default function QuotesPage() {
  return (
    <AppShell>
      <AppHeader
        subtitle={<span className="block text-label-sm text-muted-foreground">Orçamentos</span>}
        action={<InstallPwaButton />}
      />
      <QuotesList />
    </AppShell>
  )
}
