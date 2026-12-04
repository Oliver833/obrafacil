import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { AppShell } from '@/components/app-shell'
import { Icon } from '@/components/icon'
import { projects } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Obras',
  description: 'Acompanhe o andamento das suas obras e reparos.',
}

export default function ProjectsPage() {
  return (
    <AppShell>
      <AppHeader subtitle={<span className="block text-label-sm text-muted-foreground">Minhas obras</span>} />
      <main className="flex flex-1 flex-col gap-4 px-4 py-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-headline text-foreground">Acompanhamento</h1>
          <p className="text-pretty text-body text-muted-foreground">
            Etapas, próximos passos e responsáveis por cada serviço contratado.
          </p>
        </div>
        <ul className="flex flex-col gap-4">
          {projects.map((project) => (
            <li key={project.id}>
              <article className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-title text-foreground">{project.title}</h2>
                    <p className="text-body text-muted-foreground">{project.providerName}</p>
                  </div>
                  <span className="font-mono text-mono tabular-nums text-primary">{project.progress}%</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div
                    role="progressbar"
                    aria-label={`Progresso de ${project.title}`}
                    aria-valuenow={project.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2 w-full overflow-hidden rounded-full bg-surface-container"
                  >
                    <div className="h-full rounded-full bg-primary" style={{ width: `${project.progress}%` }} />
                  </div>
                  <p className="text-label-sm text-muted-foreground">{project.stage}</p>
                </div>
                <div className="flex items-start gap-2 rounded-lg bg-surface-low p-4">
                  <Icon name="event_upcoming" size={20} className="text-primary" />
                  <div className="flex flex-col">
                    <span className="text-label-sm text-muted-foreground">Próximo passo</span>
                    <span className="text-body text-foreground">{project.nextStep}</span>
                  </div>
                </div>
                <p className="font-mono text-mono-sm tabular-nums text-muted-foreground">
                  Início: {project.startDate}
                </p>
              </article>
            </li>
          ))}
        </ul>
      </main>
    </AppShell>
  )
}
