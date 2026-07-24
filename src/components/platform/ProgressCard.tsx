'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { getRank, RANK_EMOJIS, RANK_TITLES } from '@/lib/ranks'

export function ProgressCard() {
  const currentChild = useAppStore((s) => s.currentChild)
  const [isOpen, setIsOpen] = useState(false)
  const [isPrinting, setIsPrinting] = useState(false)

  if (!currentChild) return null

  const rank = getRank(currentChild.xp)
  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const handlePrint = () => {
    setIsPrinting(true)
    setTimeout(() => {
      window.print()
      setIsPrinting(false)
    }, 300)
  }

  const gradeEmoji = currentChild.xp >= 5000 ? '🏆' : currentChild.xp >= 2000 ? '🌟' : currentChild.xp >= 500 ? '⭐' : '🌱'

  return (
    <>
      {/* Trigger button - shown on child dashboard */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 rounded-xl bg-white/80 shadow-md border border-gray-200 hover:border-coral/30 hover:shadow-lg transition-all text-sm font-bold text-muted-foreground flex items-center gap-2 cursor-pointer"
        type="button"
      >
        📊 Carte de progrès
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="progress-card-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center px-4"
            onClick={(e) => { if (e.target === e.currentTarget) setIsOpen(false) }}
          >
            <motion.div
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              initial={{ scale: 0.8, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
            >
              {/* Header gradient */}
              <div className="bg-gradient-to-r from-coral/20 via-sky/20 to-lime/20 p-6 text-center relative overflow-hidden">
                <div className="absolute inset-0 dot-pattern opacity-30" />
                <div className="relative z-10">
                  <span className="text-5xl block mb-2">{RANK_EMOJIS[rank]}</span>
                  <h2 className="text-2xl font-black gradient-text">Carte de Progrès</h2>
                  <p className="text-sm text-muted-foreground mt-1">KidTech World • {today}</p>
                </div>
              </div>

              {/* Card content */}
              <div className="p-6 space-y-5" id="progress-card-content">
                {/* Profile row */}
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-coral/20 to-pink/20 flex items-center justify-center text-4xl shadow-md">
                    {currentChild.avatarSeed === 'astronaut' ? '👨‍🚀' :
                     currentChild.avatarSeed === 'robot' ? '🤖' :
                     currentChild.avatarSeed === 'ninja' ? '🥷' :
                     currentChild.avatarSeed === 'wizard' ? '🧙' :
                     currentChild.avatarSeed === 'princess' ? '👸' :
                     currentChild.avatarSeed === 'pirate' ? '🏴‍☠️' :
                     currentChild.avatarSeed === 'scientist' ? '🧑‍🔬' :
                     currentChild.avatarSeed === 'dragon' ? '🐉' :
                     currentChild.avatarSeed === 'unicorn' ? '🦄' :
                     currentChild.avatarSeed === 'superhero' ? '🦸' :
                     currentChild.avatarSeed === 'cat' ? '🐱' : '👽'}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-black">{currentChild.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{RANK_EMOJIS[rank]} {RANK_TITLES[rank]}</span>
                      <span>•</span>
                      <span>Niveau {currentChild.level}</span>
                    </div>
                  </div>
                  <div className="text-3xl">{gradeEmoji}</div>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { emoji: '⚡', label: 'XP Total', value: currentChild.xp.toLocaleString('fr-FR'), color: '#FFD93D' },
                    { emoji: '⭐', label: 'Étoiles', value: currentChild.stars, color: '#FF85A1' },
                    { emoji: '🪙', label: 'Pièces', value: currentChild.coins, color: '#FF9A3C' },
                    { emoji: '🔥', label: 'Série', value: `${currentChild.streak} jours`, color: '#FF6B6B' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="text-center p-3 rounded-xl bg-white shadow-sm border border-gray-100"
                    >
                      <span className="text-2xl block mb-1">{stat.emoji}</span>
                      <div className="text-lg font-black" style={{ color: stat.color }}>
                        {stat.value}
                      </div>
                      <div className="text-xs text-muted-foreground font-medium">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Motivational message */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-sun/10 to-orange/10 border border-sun/20 text-center">
                  <p className="text-sm font-bold" style={{ color: '#FF9A3C' }}>
                    {currentChild.xp >= 5000
                      ? '🏆 Incroyable ! Tu es un véritable expert de l\'informatique !'
                      : currentChild.xp >= 2000
                        ? '🌟 Excellent progrès ! Continue comme ça !'
                        : currentChild.xp >= 500
                          ? '⭐ Bravo ! Tu apprends vite !'
                          : '🌱 Super début ! Chaque jour, tu deviens plus fort !'}
                  </p>
                </div>

                {/* Footer info */}
                <div className="text-center text-xs text-muted-foreground/60">
                  <p>Generated by KidTech World • Fait avec ❤️ pour les enfants</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="px-6 pb-6 flex gap-3">
                <button
                  onClick={handlePrint}
                  disabled={isPrinting}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-sky to-sky/80 text-white font-bold text-sm shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                  type="button"
                >
                  {isPrinting ? '🖨️ Impression...' : '🖨️ Imprimer'}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-3 rounded-2xl bg-gray-100 text-muted-foreground font-bold text-sm hover:bg-gray-200 active:scale-[0.98] transition-all cursor-pointer"
                  type="button"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
