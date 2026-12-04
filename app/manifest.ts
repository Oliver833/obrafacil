import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ObraFácil — Serviços para Casa e Apartamento',
    short_name: 'ObraFácil',
    description:
      'Fale direto com empresas e autônomos de obra verificados na sua região.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FFFFFF',
    theme_color: '#991B1B',
    lang: 'pt-BR',
    categories: ['lifestyle', 'business', 'utilities'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Orçamentos', url: '/orcamentos', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Profissionais', url: '/profissionais', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
    ],
  }
}
