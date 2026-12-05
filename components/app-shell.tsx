import { BottomNav } from '@/components/bottom-nav'
import { DeviceLocationAutoDetect } from '@/components/location-picker'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-surface pb-24 md:border-x md:border-border">
      <DeviceLocationAutoDetect />
      {children}
      <BottomNav />
    </div>
  )
}
