import { NextResponse } from 'next/server'
import { categories, type CategoryId } from '@/lib/data'
import { buildQuery, mapElements } from '@/lib/osm'

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]
const RADII_M = [10_000, 30_000, 60_000]

async function overpass(query: string) {
  for (const url of ENDPOINTS) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'ObraFacil/1.0 (busca de profissionais por localizacao)',
        },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(22_000),
      })
      if (!res.ok) continue
      const json = await res.json()
      return (json.elements ?? []) as Parameters<typeof mapElements>[0]
    } catch {
      // tenta o próximo servidor
    }
  }
  return null
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = Number(searchParams.get('lat'))
  const lng = Number(searchParams.get('lng'))
  const categoria = searchParams.get('categoria')

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: 'Coordenadas inválidas.' }, { status: 400 })
  }

  const cats: CategoryId[] = categories.some((c) => c.id === categoria)
    ? [categoria as CategoryId]
    : categories.map((c) => c.id)

  // Arredonda (~1 km) para aproveitar o cache e não expor a posição exata.
  const qLat = Math.round(lat * 100) / 100
  const qLng = Math.round(lng * 100) / 100

  for (const radius of RADII_M) {
    const elements = await overpass(buildQuery(cats, qLat, qLng, radius))
    if (elements === null) {
      return NextResponse.json(
        { error: 'Serviço de busca indisponível no momento.' },
        { status: 502 },
      )
    }
    const providers = mapElements(elements, lat, lng)
    if (providers.length > 0 || radius === RADII_M[RADII_M.length - 1]) {
      return NextResponse.json(
        { providers, radiusKm: radius / 1000 },
        { headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' } },
      )
    }
  }
  return NextResponse.json({ providers: [], radiusKm: 60 })
}
