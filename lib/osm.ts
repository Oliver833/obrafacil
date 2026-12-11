import { categories, distanceKm, type CategoryId, type Provider } from '@/lib/data'

/** Tags `craft=*` do OpenStreetMap que correspondem a cada categoria do app. */
export const CRAFTS: Record<CategoryId, string[]> = {
  hidraulica: ['plumber'],
  eletrica: ['electrician'],
  alvenaria: ['builder', 'bricklayer', 'mason', 'tiler'],
  pintura: ['painter'],
  telhado: ['roofer'],
  gesso: ['plasterer'],
}

export function buildQuery(cats: CategoryId[], lat: number, lng: number, radiusM: number) {
  const crafts = cats.flatMap((c) => CRAFTS[c])
  const parts = crafts.map((craft) => `nwr(around:${radiusM},${lat},${lng})["craft"="${craft}"];`)
  return `[out:json][timeout:20];(${parts.join('')});out center tags 120;`
}

type OsmElement = {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

function categoriesFromTags(tags: Record<string, string>): CategoryId[] {
  const crafts = (tags.craft ?? '').split(';').map((c) => c.trim())
  return (Object.keys(CRAFTS) as CategoryId[]).filter((cat) =>
    CRAFTS[cat].some((craft) => crafts.includes(craft)),
  )
}

export function mapElements(elements: OsmElement[], lat: number, lng: number): Provider[] {
  const seen = new Set<string>()
  const out: Provider[] = []

  for (const el of elements) {
    const tags = el.tags ?? {}
    const name = tags.name?.trim()
    const pLat = el.lat ?? el.center?.lat
    const pLng = el.lon ?? el.center?.lon
    if (!name || pLat === undefined || pLng === undefined) continue

    const cats = categoriesFromTags(tags)
    if (cats.length === 0) continue

    const dedupeKey = `${name.toLowerCase()}|${pLat.toFixed(3)}|${pLng.toFixed(3)}`
    if (seen.has(dedupeKey)) continue
    seen.add(dedupeKey)

    const km = distanceKm(lat, lng, pLat, pLng)
    const phone = tags.phone || tags['contact:phone'] || tags['contact:mobile'] || tags['contact:whatsapp'] || ''
    const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(', ')
    const area = tags['addr:suburb'] || tags['addr:city'] || ''
    const labels = cats.map((c) => categories.find((x) => x.id === c)?.label).filter(Boolean)

    out.push({
      id: `osm-${el.type}-${el.id}`,
      name,
      kind: 'empresa',
      categories: cats,
      specialty: labels.join(' · '),
      rating: '',
      description: [street, tags.opening_hours && `Horário: ${tags.opening_hours}`]
        .filter(Boolean)
        .join(' — ') || 'Empresa encontrada perto de você.',
      phone,
      area,
      highlight: `a ${km.toFixed(1).replace('.', ',')} km de você`,
      highlightTone: 'muted',
      image: '',
      imageAlt: '',
      serves: ['casa', 'apartamento'],
      distanceKm: km,
      source: 'osm',
    })
  }

  return out.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
}
