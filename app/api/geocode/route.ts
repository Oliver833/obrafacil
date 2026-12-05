import { NextResponse, type NextRequest } from 'next/server'

type NominatimAddress = Partial<
  Record<
    | 'neighbourhood'
    | 'suburb'
    | 'quarter'
    | 'city_district'
    | 'district'
    | 'city'
    | 'town'
    | 'village'
    | 'municipality'
    | 'state',
    string
  >
>

function parseCoordinate(value: string | null, limit: number) {
  if (value === null || value.trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : null
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const lat = parseCoordinate(searchParams.get('lat'), 90)
  const lng = parseCoordinate(searchParams.get('lng'), 180)

  if (lat === null || lng === null) {
    return NextResponse.json({ error: 'Coordenadas inválidas' }, { status: 400 })
  }

  const url = new URL('https://nominatim.openstreetmap.org/reverse')
  url.search = new URLSearchParams({
    format: 'jsonv2',
    lat: lat.toFixed(5),
    lon: lng.toFixed(5),
    zoom: '16',
    addressdetails: '1',
    'accept-language': 'pt-BR',
  }).toString()

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ObraFacil/1.0 (https://v0.app)' },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) throw new Error(`Nominatim ${res.status}`)

    const data = (await res.json()) as { address?: NominatimAddress }
    const a = data.address ?? {}
    const area = a.neighbourhood ?? a.suburb ?? a.quarter ?? a.city_district ?? a.district
    const city = a.city ?? a.town ?? a.village ?? a.municipality ?? a.state
    const label = [area, city].filter(Boolean).join(', ')

    return NextResponse.json({ label: label || null })
  } catch {
    return NextResponse.json({ label: null }, { status: 502 })
  }
}
