import { useEffect, useState } from 'react'

// Capture immediately when the bundle loads, before React mounts Header
let savedPrompt = null
const listeners = new Set()

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    savedPrompt = event
    console.log('[PWA] beforeinstallprompt fired')
    listeners.forEach((notify) => notify(savedPrompt))
  })

  window.addEventListener('appinstalled', () => {
    savedPrompt = null
    listeners.forEach((notify) => notify(null))
  })
}

export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(savedPrompt)
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    )
  })

  useEffect(() => {
    const sync = (nextPrompt) => {
      setDeferredPrompt(nextPrompt)
      if (!nextPrompt) setIsInstalled(true)
    }

    listeners.add(sync)
    setDeferredPrompt(savedPrompt)

    return () => {
      listeners.delete(sync)
    }
  }, [])

  const promptInstall = async () => {
    if (!deferredPrompt) return false
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    savedPrompt = null
    setDeferredPrompt(null)
    return outcome === 'accepted'
  }

  return {
    canInstall: Boolean(deferredPrompt) && !isInstalled,
    isInstalled,
    promptInstall,
  }
}