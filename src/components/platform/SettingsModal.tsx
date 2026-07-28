'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'

export function SettingsModal() {
  const showSettings = useAppStore((s) => s.showSettings)
  const setShowSettings = useAppStore((s) => s.setShowSettings)
  const soundEnabled = useAppStore((s) => s.soundEnabled)
  const setSoundEnabled = useAppStore((s) => s.setSoundEnabled)
  const largeText = useAppStore((s) => s.largeText)
  const setLargeText = useAppStore((s) => s.setLargeText)
  const highContrast = useAppStore((s) => s.highContrast)
  const setHighContrast = useAppStore((s) => s.setHighContrast)
  const reduceMotion = useAppStore((s) => s.reduceMotion)
  const setReduceMotion = useAppStore((s) => s.setReduceMotion)
  const voiceEnabled = useAppStore((s) => s.voiceEnabled)
  const setVoiceEnabled = useAppStore((s) => s.setVoiceEnabled)

  // Sync with SoundToggle's localStorage on mount
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  useEffect(() => {
    const saved = localStorage.getItem('kidtech-sound')
    if (saved !== null) {
      setSoundEnabled(saved === 'true')
    }
  }, [setSoundEnabled])

  const handleSoundToggle = () => {
    const newVal = !soundEnabled
    setSoundEnabled(newVal)
    localStorage.setItem('kidtech-sound', String(newVal))
    if (typeof window !== 'undefined') {
      (window as any).__kidtech_sound = newVal
    }
  }

  if (!mounted) return null

  return (
    <AnimatePresence>
      {showSettings && (
        <>
          {/* Backdrop blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-black/30 backdrop-blur-sm"
            onClick={() => setShowSettings(false)}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 40 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed inset-0 z-[101] flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
              {/* Header */}
              <div className="relative bg-gradient-to-r from-coral/10 via-sky/10 to-lime/10 px-6 pt-6 pb-4">
                <h2 className="text-xl font-black text-center">
                  ⚙️ Paramètres
                </h2>
                {/* Round X close button */}
                <button
                  onClick={() => setShowSettings(false)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white shadow-md border border-border/50 flex items-center justify-center text-sm font-bold text-muted-foreground hover:text-foreground hover:shadow-lg transition-all"
                >
                  ✕
                </button>
              </div>

              {/* Settings content */}
              <div className="p-6 space-y-4 custom-scrollbar" style={{maxHeight: '70vh'}}>
                {/* Sound Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {soundEnabled ? '🔊' : '🔇'}
                    </span>
                    <div>
                      <p className="font-bold text-sm">Son</p>
                      <p className="text-xs text-muted-foreground">
                        {soundEnabled ? 'Activé' : 'Désactivé'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleSoundToggle}
                    className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
                      soundEnabled ? 'bg-coral' : 'bg-gray-300'
                    }`}
                  >
                    <motion.div
                      className="absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md"
                      animate={{ left: soundEnabled ? '1.375rem' : '0.125rem' }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>

                {/* Divider */}
                <div className="border-t border-border/50" />

                {/* Accessibility Section */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">♿</span>
                    <div>
                      <p className="font-bold text-sm">Accessibilité</p>
                      <p className="text-xs text-muted-foreground">Options pour tous</p>
                    </div>
                  </div>

                  {/* Large Text Toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🔤</span>
                      <span className="text-sm font-medium">Gros texte</span>
                    </div>
                    <button
                      onClick={() => setLargeText(!largeText)}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${largeText ? 'bg-coral' : 'bg-gray-300'}`}
                      aria-label={largeText ? 'Désactiver le gros texte' : 'Activer le gros texte'}
                    >
                      <motion.div
                        className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                        animate={{ left: largeText ? '1.375rem' : '0.125rem' }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>

                  {/* High Contrast Toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">◐</span>
                      <span className="text-sm font-medium">Contraste élevé</span>
                    </div>
                    <button
                      onClick={() => setHighContrast(!highContrast)}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${highContrast ? 'bg-coral' : 'bg-gray-300'}`}
                      aria-label={highContrast ? 'Désactiver le contraste élevé' : 'Activer le contraste élevé'}
                    >
                      <motion.div
                        className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                        animate={{ left: highContrast ? '1.375rem' : '0.125rem' }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>

                  {/* Reduced Motion Toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">⏸️</span>
                      <span className="text-sm font-medium">Réduire les animations</span>
                    </div>
                    <button
                      onClick={() => setReduceMotion(!reduceMotion)}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${reduceMotion ? 'bg-coral' : 'bg-gray-300'}`}
                      aria-label={reduceMotion ? 'Activer les animations' : 'Réduire les animations'}
                    >
                      <motion.div
                        className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                        animate={{ left: reduceMotion ? '1.375rem' : '0.125rem' }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>

                  {/* Voice / TTS Toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🗣️</span>
                      <span className="text-sm font-medium">Voix (lecture des questions)</span>
                    </div>
                    <button
                      onClick={() => setVoiceEnabled(!voiceEnabled)}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${voiceEnabled ? 'bg-sky' : 'bg-gray-300'}`}
                      aria-label={voiceEnabled ? 'Désactiver la voix' : 'Activer la voix'}
                    >
                      <motion.div
                        className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                        animate={{ left: voiceEnabled ? '1.375rem' : '0.125rem' }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-border/50" />

                {/* Language Selector */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">🌍</span>
                    <div>
                      <p className="font-bold text-sm">Langue</p>
                      <p className="text-xs text-muted-foreground">Choisis ta langue</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 px-4 py-2.5 rounded-xl bg-coral/10 border-2 border-coral text-center font-bold text-sm">
                      🇫🇷 Français
                    </div>
                    <div className="relative flex-1">
                      <div className="px-4 py-2.5 rounded-xl bg-gray-100 border-2 border-border/50 text-center font-bold text-sm text-muted-foreground cursor-not-allowed">
                        🇬🇧 English
                      </div>
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-foreground text-white text-[10px] font-bold whitespace-nowrap">
                        bientôt !
                      </span>
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-border/50" />

                {/* Theme Selector */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">🎨</span>
                    <div>
                      <p className="font-bold text-sm">Thème</p>
                      <p className="text-xs text-muted-foreground">Apparence de l'interface</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 px-4 py-2.5 rounded-xl bg-sky/10 border-2 border-sky text-center font-bold text-sm">
                      ☀️ Clair
                    </div>
                    <div className="relative flex-1">
                      <div className="px-4 py-2.5 rounded-xl bg-gray-100 border-2 border-border/50 text-center font-bold text-sm text-muted-foreground cursor-not-allowed">
                        🌙 Sombre
                      </div>
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-foreground text-white text-[10px] font-bold whitespace-nowrap">
                        bientôt !
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
