'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'

const typeConfig = {
  xp: { emoji: '⚡', label: 'XP', color: '#FFD93D', bgColor: 'rgba(255,217,61,0.15)' },
  coins: { emoji: '🪙', label: 'pièces', color: '#FF9F43', bgColor: 'rgba(255,159,67,0.15)' },
  stars: { emoji: '⭐', label: 'étoiles', color: '#6BCB77', bgColor: 'rgba(107,203,119,0.15)' },
} as const

export function XPPopup() {
  const xpPopups = useAppStore((s) => s.xpPopups)

  return (
    <div className="fixed top-20 right-4 z-[80] flex flex-col items-end gap-2 pointer-events-none">
      <AnimatePresence>
        {xpPopups.map((popup, index) => {
          const config = typeConfig[popup.type]
          return (
            <motion.div
              key={popup.id}
              initial={{ x: 40, opacity: 0, scale: 0.5, y: 0 }}
              animate={{
                x: 0,
                opacity: 1,
                scale: 1,
                y: -20 - index * 48,
              }}
              exit={{ opacity: 0, scale: 0.5, y: -30 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="px-4 py-2 rounded-xl shadow-lg border border-white/50 backdrop-blur-sm"
              style={{ backgroundColor: config.bgColor }}
            >
              <span className="text-lg font-black" style={{ color: config.color }}>
                {config.emoji} +{popup.amount} {config.label}
              </span>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
