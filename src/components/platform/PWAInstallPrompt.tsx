'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { usePWA } from '@/lib/usePWA'

export function PWAInstallPrompt() {
  const { canInstall, isOnline, installApp, dismissPrompt } = usePWA()

  // Show install prompt only if eligible
  if (!canInstall) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="fixed bottom-24 right-4 left-4 sm:left-auto sm:max-w-sm z-[200]"
      >
        <div className="bg-white rounded-2xl shadow-2xl border-2 border-coral/30 p-4 relative overflow-hidden">
          {/* Decorative gradient */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-coral via-sky to-lime" />

          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-coral to-sky flex items-center justify-center text-2xl shrink-0 shadow-md">
              📲
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="font-black text-sm text-foreground">
                Installe BambinApp ! 🚀
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                Ajoute l&apos;app sur ton écran d&apos;accueil pour y accéder facilement, même hors ligne !
              </p>

              {/* Action buttons */}
              <div className="flex items-center gap-2 mt-2.5">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={installApp}
                  className="px-4 py-1.5 rounded-lg bg-coral text-white text-xs font-bold shadow-md hover:shadow-lg transition-shadow"
                >
                  Installer
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={dismissPrompt}
                  className="px-3 py-1.5 rounded-lg bg-muted text-muted-foreground text-xs font-medium hover:bg-muted/80 transition-colors"
                >
                  Plus tard
                </motion.button>
              </div>
            </div>
          </div>

          {/* Close button */}
          <button
            onClick={dismissPrompt}
            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-muted/50 flex items-center justify-center text-xs text-muted-foreground hover:bg-muted transition-colors"
          >
            ✕
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export function PWALoadingIndicator() {
  const { isOnline } = usePWA()

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-[300] bg-orange text-white text-center py-2 text-xs font-bold flex items-center justify-center gap-2"
        >
          <span className="animate-pulse">📡</span>
          <span>Hors ligne — Tu peux continuer à jouer !</span>
          <span className="animate-pulse">📡</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
