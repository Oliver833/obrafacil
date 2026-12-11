import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { InstallPwaButton } from '@/components/install-pwa-button'
import { LocationPicker } from '@/components/location-picker'
import { ServicePicker } from '@/components/service-picker'

export default function HomePage() {
  return (
    <AppShell>
      <AppHeader subtitle={<LocationPicker />} action={<InstallPwaButton />} />
      <ServicePicker />
    </AppShell>
  )
}
