import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { InstallPwaButton } from '@/components/install-pwa-button'
import { LocationText } from '@/components/location-picker'
import { ServicePicker } from '@/components/service-picker'

export default function HomePage() {
  return (
    <AppShell>
      <AppHeader subtitle={<LocationText />} action={<InstallPwaButton />} />
      <ServicePicker />
    </AppShell>
  )
}
