'use client'

import { useEffect, useState } from 'react'
import { Icon } from '@/components/icon'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallPwaButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [showHint, setShowHint] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) setInstalled(true)

    const onPrompt = (event: Event) => {
      event.preventDefault()
      setDeferred(event as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferred(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const handleClick = async () => {
    if (installed) return
    if (deferred) {
      await deferred.prompt()
      const { outcome } = await deferred.userChoice
      if (outcome === 'accepted') setInstalled(true)
      setDeferred(null)
      return
    }
    setShowHint((v) => !v)
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        aria-expanded={deferred || installed ? undefined : showHint}
        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-border bg-surface-low px-2 py-1 text-label-sm text-foreground transition-colors duration-100 hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Icon name={installed ? 'check_circle' : 'install_mobile'} size={16} className="text-primary" />
        <span>{installed ? 'App pronto!' : 'Instalar PWA'}</span>
      </button>
      {showHint && !installed && (
        <div
          role="status"
          className="absolute right-0 top-full z-30 mt-2 w-60 rounded-lg border border-border bg-surface p-3 text-body text-muted-foreground shadow-lg"
        >
          <p className="text-pretty">
            No celular, toque em <strong className="text-foreground">Compartilhar</strong> ou no menu
            do navegador e escolha{' '}
            <strong className="text-foreground">Adicionar à Tela de Início</strong>.
          </p>
        </div>
      )}
    </div>
  )
}
