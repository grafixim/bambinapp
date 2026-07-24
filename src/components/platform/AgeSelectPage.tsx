'use client'

import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { AGE_GROUPS } from '@/types'

export function AgeSelectPage() {
  const navigate = useAppStore((s) => s.navigate)
  const setSelectedAge = useAppStore((s) => s.setSelectedAge)

  const handleSelect = (age: number) => {
    setSelectedAge(age)
    navigate('create-profile')
  }

  return (
    <div className="animated-bg page-enter min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-3xl mx-auto w-full text-center">
        {/* Back button */}
        <motion.button
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          onClick={() => navigate('welcome')}
          className="absolute top-4 left-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Retour
        </motion.button>

        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-black mb-2">
            <span className="gradient-text-2">Quel âge as-tu ? 🎂</span>
          </h1>
          <p className="text-muted-foreground">
            {"Choisis ta tranche d'âge pour commencer l'aventure !".split('').map((char, ci) => (
              <span key={ci} className="wavy-text" style={{ animationDelay: `${ci * 0.05}s` }}>{char}</span>
            ))}
          </p>
        </motion.div>

        <div className="stagger-in grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {AGE_GROUPS.map((group, i) => (
            <motion.button
              key={group.label}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 + i * 0.1, type: 'spring', stiffness: 200, damping: 15 }}
              whileHover={{ scale: 1.08, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSelect(group.range[0])}
              className="glass-card game-card magnetic-btn card-tilt float-shadow gradient-shift relative overflow-hidden rounded-2xl p-6 text-center shadow-lg border-2 border-transparent hover:border-white/50 transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${group.color}40, ${group.color}20)`,
              }}
            >
              <motion.div
                className="text-5xl mb-3"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
              >{group.emoji}</motion.div>
              <div className="text-xl font-black mb-1" style={{ color: group.color }}>
                {group.label}
              </div>
              <div className="text-xs text-muted-foreground leading-relaxed">{group.description}</div>
              <div
                className="absolute -bottom-2 -right-2 w-16 h-16 rounded-full opacity-20"
                style={{ backgroundColor: group.color }}
              />
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
