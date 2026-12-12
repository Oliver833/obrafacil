import { NextResponse } from 'next/server'
import { categories, type CategoryId } from '@/lib/data'
import { buildQuery, mapElements } from '@/lib/osm'

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

async function overpass(query: string) {
  for (const url of ENDPOINTS) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'ObraFacil/1.0 (busca de profissionais por localizacao)',
        },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(100_000),
        cache: 'no-store',
      })
      if (!response.ok) continue
      const json = await response.json()
      return (json.elements ?? []) as Parameters<typeof mapElements>[0]
    } catch {
      // Tenta o próximo servidor Overpass.
    }
  }
  return null
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = Number(searchParams.get('lat'))
  const lng = Number(searchParams.get('lng'))
  const category = searchParams.get('categoria')

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: 'Coordenadas inválidas.' }, { status: 400 })
  }

  const selectedCategories: CategoryId[] = categories.some((item) => item.id === category)
    ? [category as CategoryId]
    : categories.map((item) => item.id)

  // Sem filtro por raio: a consulta cobre o Brasil inteiro.
  const elements = await overpass(buildQuery(selectedCategories))
  if (elements === null) {
    return NextResponse.json(
      { error: 'O serviço de busca de empresas está temporariamente indisponível. Tente novamente.' },
      { status: 502 },
    )
  }

  const providers = mapElements(elements, lat, lng)
  return NextResponse.json(
    { providers, total: providers.length, scope: 'Brasil' },
    { headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' } },
  )
}
