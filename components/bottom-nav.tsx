'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@/components/icon'
import { cn } from '@/lib/utils'

const items = [
  { href: '/', label: 'Serviços', icon: 'home', match: ['/', '/profissionais'] },
  { href: '/orcamentos', label: 'Orçamentos', icon: 'assignment', match: ['/orcamentos'] },
  { href: '/obras', label: 'Obras', icon: 'construction', match: ['/obras'] },
  { href: '/conta', label: 'Conta', icon: 'person', match: ['/conta'] },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4 gap-1 px-4 py-2">
        {items.map((item) => {
          const active = item.match.includes(pathname)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 text-label-sm transition-colors duration-100',
                  active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon name={item.icon} size={22} filled={active} />
                <span>{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
