import type { Metadata } from 'next'
import { AppShell } from '@/components/app-shell'
import { ProvidersBrowser } from '@/components/providers-browser'
import { categories, type CategoryId, type PropertyType } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Profissionais',
  description: 'Empresas e autônomos de obra verificados na sua região.',
}

export default async function ProvidersPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; imovel?: string }>
}) {
  const { categoria, imovel } = await searchParams
  const category = categories.some((c) => c.id === categoria) ? (categoria as CategoryId) : null
  const property = imovel === 'casa' || imovel === 'apartamento' ? (imovel as PropertyType) : null

  return (
    <AppShell>
      <ProvidersBrowser
        key={`${category ?? 'all'}-${property ?? 'any'}`}
        initialCategory={category}
        property={property}
      />
    </AppShell>
  )
}
