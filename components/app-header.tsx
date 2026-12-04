import { Icon } from '@/components/icon'

type AppHeaderProps = {
  subtitle: React.ReactNode
  action?: React.ReactNode
  children?: React.ReactNode
}

export function AppHeader({ subtitle, action, children }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex flex-col gap-2 border-b border-border bg-surface px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Icon name="home_repair_service" size={20} />
          </div>
          <div>
            <span className="block font-display text-title text-foreground">ObraFácil</span>
            {subtitle}
          </div>
        </div>
        {action}
      </div>
      {children}
    </header>
  )
}
