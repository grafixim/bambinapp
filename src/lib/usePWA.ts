'use client'

import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function usePWA() {
  const [isInstalled, setIsInstalled] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    // Check if already installed
    if (typeof window !== 'undefined') {
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true
      setIsInstalled(isStandalone)

      // Online/offline detection
      const handleOnline = () => setIsOnline(true)
      const handleOffline = () => setIsOnline(false)
      setIsOnline(navigator.onLine)
      window.addEventListener('online', handleOnline)
      window.addEventListener('offline', handleOffline)

      // Capture install prompt
      const handleBeforeInstall = (e: Event) => {
        e.preventDefault()
        setInstallPrompt(e as BeforeInstallPromptEvent)
      }
      window.addEventListener('beforeinstallprompt', handleBeforeInstall)

      // Register service worker
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .register('/sw.js')
          .then((reg) => {
            console.log('Service Worker registered:', reg.scope)
          })
          .catch((err) => {
            console.log('Service Worker registration failed:', err)
          })
      }

      // Detect when app is installed
      window.addEventListener('appinstalled', () => {
        setIsInstalled(true)
        setInstallPrompt(null)
      })

      return () => {
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('offline', handleOffline)
        window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      }
    }
  }, [])

  const installApp = async () => {
    if (!installPrompt) return false
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') {
      setInstallPrompt(null)
      setIsInstalled(true)
      return true
    }
    return false
  }

  const dismissPrompt = () => {
    setInstallPrompt(null)
  }

  return {
    isInstalled,
    isOnline,
    canInstall: !!installPrompt && !isInstalled,
    installApp,
    dismissPrompt,
  }
}
