import { categories, distanceKm, type CategoryId, type Provider } from '@/lib/data'

/** Tags craft do OpenStreetMap que correspondem a cada categoria do app. */
export const CRAFTS: Record<CategoryId, string[]> = {
  hidraulica: ['plumber'],
  eletrica: ['electrician'],
  alvenaria: ['builder', 'bricklayer', 'mason', 'tiler'],
  pintura: ['painter'],
  telhado: ['roofer'],
  gesso: ['plasterer'],
}

/** Consulta todo o território brasileiro, sem raio máximo em torno do cliente. */
export function buildQuery(cats: CategoryId[]) {
  const crafts = Array.from(new Set(cats.flatMap((category) => CRAFTS[category])))
  const parts = crafts.map((craft) => `nwr(area.searchArea)["craft"="${craft}"];`)
  return `[out:json][timeout:90];area["ISO3166-1"="BR"]["admin_level"="2"]->.searchArea;(${parts.join('')});out center tags;`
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
  const crafts = (tags.craft ?? '').split(';').map((craft) => craft.trim())
  return (Object.keys(CRAFTS) as CategoryId[]).filter((category) =>
    CRAFTS[category].some((craft) => crafts.includes(craft)),
  )
}

export function mapElements(elements: OsmElement[], lat: number, lng: number): Provider[] {
  const seen = new Set<string>()
  const out: Provider[] = []

  for (const element of elements) {
    const tags = element.tags ?? {}
    const name = tags.name?.trim()
    const providerLat = element.lat ?? element.center?.lat
    const providerLng = element.lon ?? element.center?.lon
    if (!name || providerLat === undefined || providerLng === undefined) continue

    const providerCategories = categoriesFromTags(tags)
    if (providerCategories.length === 0) continue

    const dedupeKey = `${name.toLowerCase()}|${providerLat.toFixed(3)}|${providerLng.toFixed(3)}`
    if (seen.has(dedupeKey)) continue
    seen.add(dedupeKey)

    const km = distanceKm(lat, lng, providerLat, providerLng)
    const phone = tags.phone || tags['contact:phone'] || tags['contact:mobile'] || tags['contact:whatsapp'] || ''
    const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(', ')
    const area = tags['addr:suburb'] || tags['addr:city'] || tags['addr:state'] || ''
    const labels = providerCategories.map((category) => categories.find((item) => item.id === category)?.label).filter(Boolean)

    out.push({
      id: `osm-${element.type}-${element.id}`,
      name,
      kind: 'empresa',
      categories: providerCategories,
      specialty: labels.join(' · '),
      rating: '',
      description: [street, tags.opening_hours && `Horário: ${tags.opening_hours}`].filter(Boolean).join(' — ') || 'Empresa encontrada no OpenStreetMap.',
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
