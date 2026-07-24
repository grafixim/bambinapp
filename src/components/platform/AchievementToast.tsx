'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'

export function AchievementToast() {
  const newAchievement = useAppStore((s) => s.newAchievement)
  const setNewAchievement = useAppStore((s) => s.setNewAchievement)

  useEffect(() => {
    if (newAchievement) {
      const timer = setTimeout(() => {
        setNewAchievement(null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [newAchievement, setNewAchievement])

  return (
    <AnimatePresence>
      {newAchievement && (
        <motion.div
          initial={{ y: 120, opacity: 0, scale: 0.8 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 120, opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] w-[90%] max-w-sm"
        >
          <div
            className="relative rounded-2xl p-[3px]"
            style={{
              background: 'linear-gradient(135deg, #FFD93D, #FF6B6B, #4D96FF, #6BCB77, #FFD93D)',
              backgroundSize: '300% 300%',
              animation: 'sparkle 2s ease-in-out infinite',
            }}
          >
            <div className="bg-white rounded-[14px] px-5 py-4 relative overflow-hidden">
              <span className="absolute top-1 left-4 text-sm animate-pulse">✨</span>
              <span className="absolute top-1 right-4 text-sm animate-pulse" style={{ animationDelay: '0.3s' }}>✨</span>
              <span className="absolute bottom-1 left-8 text-xs animate-pulse" style={{ animationDelay: '0.6s' }}>✨</span>
              <span className="absolute bottom-1 right-8 text-xs animate-pulse" style={{ animationDelay: '0.9s' }}>✨</span>

              <div className="flex items-center gap-4">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
                  className="text-5xl shrink-0"
                >
                  {newAchievement.emoji}
                </motion.div>

                <div className="flex-1 min-w-0">
                  <div className="text-[10px] uppercase font-bold text-coral tracking-wide mb-0.5">
                    Nouveau succes !
                  </div>
                  <h3 className="text-base font-black truncate">
                    {newAchievement.name}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {newAchievement.description}
                  </p>
                </div>

                <button
                  onClick={() => setNewAchievement(null)}
                  className="shrink-0 w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs text-muted-foreground hover:bg-gray-200 transition-colors"
                >
                  X
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
