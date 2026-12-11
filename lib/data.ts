export type PropertyType = 'casa' | 'apartamento'
export type CategoryId = 'alvenaria' | 'eletrica' | 'hidraulica' | 'pintura' | 'telhado' | 'gesso'
export type ProviderKind = 'empresa' | 'autonomo'

export const propertyOptions: {
  id: PropertyType
  label: string
  description: string
  icon: string
}[] = [
  { id: 'casa', label: 'Casa', description: 'Telhados, lajes, muros e reformas gerais', icon: 'home' },
  {
    id: 'apartamento',
    label: 'Apartamento',
    description: 'Reparos internos e regras de condomínio',
    icon: 'apartment',
  },
]

export const categories: { id: CategoryId; label: string; icon: string }[] = [
  { id: 'alvenaria', label: 'Alvenaria', icon: 'foundation' },
  { id: 'eletrica', label: 'Elétrica', icon: 'bolt' },
  { id: 'hidraulica', label: 'Hidráulica', icon: 'water_drop' },
  { id: 'pintura', label: 'Pintura', icon: 'format_paint' },
  { id: 'telhado', label: 'Telhado', icon: 'roofing' },
  { id: 'gesso', label: 'Gesso', icon: 'grid_view' },
]

export type Trade = {
  name: string
  category: CategoryId
  description: string
  icon: string
  count: number
  availableFor: PropertyType[]
}

export const trades: Trade[] = [
  {
    name: 'Encanadores',
    category: 'hidraulica',
    description: 'Vazamentos, registros, sifões e desentupimento',
    icon: 'water_drop',
    count: 18,
    availableFor: ['casa', 'apartamento'],
  },
  {
    name: 'Eletricistas',
    category: 'eletrica',
    description: 'Disjuntores, chuveiros, tomadas e quadros',
    icon: 'bolt',
    count: 24,
    availableFor: ['casa', 'apartamento'],
  },
  {
    name: 'Pedreiros e Alvenaria',
    category: 'alvenaria',
    description: 'Reboco, porcelanato, muros e reformas',
    icon: 'foundation',
    count: 31,
    availableFor: ['casa', 'apartamento'],
  },
  {
    name: 'Pintores',
    category: 'pintura',
    description: 'Pintura interna, fachada e massa corrida',
    icon: 'format_paint',
    count: 19,
    availableFor: ['casa', 'apartamento'],
  },
  {
    name: 'Telhado e Laje',
    category: 'telhado',
    description: 'Calhas, telhas e impermeabilização',
    icon: 'roofing',
    count: 11,
    availableFor: ['casa'],
  },
  {
    name: 'Gesso e Drywall',
    category: 'gesso',
    description: 'Forro rebaixado, sanca e divisórias',
    icon: 'grid_view',
    count: 14,
    availableFor: ['apartamento'],
  },
]

export type Provider = {
  id: string
  name: string
  kind: ProviderKind
  categories: CategoryId[]
  specialty: string
  rating: string
  description: string
  phone: string
  area: string
  highlight: string
  highlightTone: 'success' | 'muted'
  image: string
  imageAlt: string
  serves: PropertyType[]
  /** Distância até o usuário, quando o prestador veio de uma busca por localização. */
  distanceKm?: number
  /** Origem do cadastro (ex.: 'osm' = OpenStreetMap). */
  source?: 'osm' | 'autonomo'
}

export const providers: Provider[] = [
  {
    id: 'camila-rocha',
    name: 'Eng. Camila Rocha',
    kind: 'autonomo',
    categories: ['eletrica'],
    specialty: 'Elétrica · CREA ativo',
    rating: '4,9',
    description: 'Troca de disjuntores, quadros elétricos e laudos residenciais NBR 5410.',
    phone: '(11) 98412-3304',
    area: 'Pinheiros',
    highlight: 'Responde em 15m',
    highlightTone: 'success',
    image: '/images/camila-rocha.jpg',
    imageAlt: 'Eng. Camila Rocha, eletricista autônoma, trabalhando em um quadro de disjuntores',
    serves: ['casa', 'apartamento'],
  },
  {
    id: 'marcos-oliveira',
    name: 'Marcos Oliveira',
    kind: 'autonomo',
    categories: ['pintura', 'alvenaria'],
    specialty: 'Pintura e Alvenaria',
    rating: '4,9',
    description: 'Reboco, massa corrida, pintura interna e assentamento de porcelanato.',
    phone: '(11) 97320-1189',
    area: 'Moema',
    highlight: '84 obras feitas',
    highlightTone: 'muted',
    image: '/images/marcos-oliveira.jpg',
    imageAlt: 'Marcos Oliveira, mestre de obras autônomo, pintando uma parede',
    serves: ['casa', 'apartamento'],
  },
  {
    id: 'construtora-paulista',
    name: 'Construtora Paulista',
    kind: 'empresa',
    categories: ['alvenaria', 'telhado'],
    specialty: 'Construção e Reformas',
    rating: '4,8',
    description: 'Equipe completa com contrato, nota fiscal, lajes e reformas gerais.',
    phone: '(11) 3045-8820',
    area: 'Pinheiros',
    highlight: 'CNPJ · Garantia 5a',
    highlightTone: 'muted',
    image: '/images/construtora-paulista.jpg',
    imageAlt: 'Obra residencial realizada pela Construtora Paulista',
    serves: ['casa', 'apartamento'],
  },
  {
    id: 'hidrofacil',
    name: 'HidroFácil Serviços',
    kind: 'empresa',
    categories: ['hidraulica'],
    specialty: 'Hidráulica 24h · CNPJ',
    rating: '4,9',
    description: 'Caça-vazamento eletrônico, troca de tubulação e manutenção predial.',
    phone: '(11) 3190-4410',
    area: 'Zona Oeste',
    highlight: 'Plantão hoje',
    highlightTone: 'success',
    image: '/images/hidrofacil.jpg',
    imageAlt: 'Técnico da HidroFácil consertando o encanamento sob uma pia',
    serves: ['casa', 'apartamento'],
  },
  {
    id: 'telhados-sul',
    name: 'Telhados Sul',
    kind: 'empresa',
    categories: ['telhado'],
    specialty: 'Telhado e Impermeabilização',
    rating: '4,7',
    description: 'Troca de telhas, calhas, rufos e impermeabilização de lajes com garantia.',
    phone: '(11) 3321-7765',
    area: 'Butantã',
    highlight: 'Orçamento grátis',
    highlightTone: 'success',
    image: '/images/telhados-sul.jpg',
    imageAlt: 'Equipe da Telhados Sul instalando telhas cerâmicas em uma casa',
    serves: ['casa'],
  },
  {
    id: 'rafael-gesso',
    name: 'Rafael Gesso & Drywall',
    kind: 'autonomo',
    categories: ['gesso'],
    specialty: 'Gesso e Drywall',
    rating: '4,8',
    description: 'Forro rebaixado, sancas com iluminação e divisórias em drywall.',
    phone: '(11) 96655-2041',
    area: 'Vila Madalena',
    highlight: 'Responde em 30m',
    highlightTone: 'success',
    image: '/images/rafael-gesso.jpg',
    imageAlt: 'Rafael finalizando um forro de gesso com sanca em um apartamento',
    serves: ['apartamento', 'casa'],
  },
]

export type Neighborhood = { name: string; lat: number; lng: number }

export const neighborhoodAreas: Neighborhood[] = [
  { name: 'Pinheiros, São Paulo', lat: -23.5648, lng: -46.6531 },
  { name: 'Moema, São Paulo', lat: -23.601, lng: -46.665 },
  { name: 'Vila Madalena, São Paulo', lat: -23.554, lng: -46.6903 },
  { name: 'Butantã, São Paulo', lat: -23.575, lng: -46.707 },
  { name: 'Perdizes, São Paulo', lat: -23.539, lng: -46.674 },
  { name: 'Lapa, São Paulo', lat: -23.522, lng: -46.699 },
]

export const neighborhoods = neighborhoodAreas.map((n) => n.name)

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

export function nearestNeighborhood(lat: number, lng: number): Neighborhood | null {
  let best: Neighborhood | null = null
  let bestKm = Number.POSITIVE_INFINITY
  for (const area of neighborhoodAreas) {
    const km = distanceKm(lat, lng, area.lat, area.lng)
    if (km < bestKm) {
      bestKm = km
      best = area
    }
  }
  return best
}

export type QuoteStatus = 'respondido' | 'agendada' | 'aguardando'
export type ContactChannel = 'whatsapp' | 'ligacao' | 'mensagem'

export type Quote = {
  id: string
  providerName: string
  kindLabel: string
  service: string
  status: QuoteStatus
  price: string
  message: string
  phone: string
  channel: ContactChannel
}

export const initialQuotes: Quote[] = [
  {
    id: 'q1',
    providerName: 'Eng. Camila Rocha',
    kindLabel: 'Autônomo',
    service: 'Troca de disjuntor',
    status: 'respondido',
    price: 'R$ 180,00',
    message: 'Disponível hoje às 15h00 em Pinheiros. Envie foto do quadro pelo WhatsApp.',
    phone: '(11) 98412-3304',
    channel: 'whatsapp',
  },
  {
    id: 'q2',
    providerName: 'Construtora Paulista',
    kindLabel: 'Empresa',
    service: 'Reforma de laje',
    status: 'agendada',
    price: 'A combinar',
    message: 'Vistoria técnica confirmada para amanhã às 09h30 com engenheiro responsável.',
    phone: '(11) 3045-8820',
    channel: 'ligacao',
  },
  {
    id: 'q3',
    providerName: 'Marcos Oliveira',
    kindLabel: 'Autônomo',
    service: 'Pintura sala 28m²',
    status: 'aguardando',
    price: '~R$ 1.450',
    message: 'Pedido enviado há 20 min. Previsão de retorno por mensagem ainda hoje.',
    phone: '(11) 97320-1189',
    channel: 'mensagem',
  },
]

export type Project = {
  id: string
  title: string
  providerName: string
  stage: string
  progress: number
  nextStep: string
  startDate: string
}

export const projects: Project[] = [
  {
    id: 'p1',
    title: 'Reforma da laje',
    providerName: 'Construtora Paulista',
    stage: 'Etapa 2 de 4 · Impermeabilização',
    progress: 45,
    nextStep: 'Vistoria do engenheiro amanhã às 09h30',
    startDate: '02/04/2026',
  },
  {
    id: 'p2',
    title: 'Quadro elétrico novo',
    providerName: 'Eng. Camila Rocha',
    stage: 'Etapa 3 de 3 · Laudo NBR 5410',
    progress: 90,
    nextStep: 'Entrega do laudo técnico por e-mail',
    startDate: '08/04/2026',
  },
  {
    id: 'p3',
    title: 'Pintura da sala',
    providerName: 'Marcos Oliveira',
    stage: 'Aguardando início',
    progress: 0,
    nextStep: 'Confirmar cor e data de início',
    startDate: 'A definir',
  },
]

export function phoneDigits(phone: string) {
  return phone.replace(/\D/g, '')
}
