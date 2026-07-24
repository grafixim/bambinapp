'use client'

import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'

const floatingEmojis = ['💻', '🎮', '🚀', '🤖', '🧩', '🌟', '🎨', '🔧', '🖥️', '⌨️', '🌐', '🛡️']
const mascots = [
  { emoji: '🤖', name: 'Roby', style: 'left-[8%] top-[15%] text-5xl', delay: 0 },
  { emoji: '🐱', name: 'Pixel', style: 'right-[10%] top-[20%] text-4xl', delay: 1 },
  { emoji: '🦄', name: 'Nico', style: 'left-[15%] bottom-[25%] text-3xl', delay: 2 },
  { emoji: '🐉', name: 'Spark', style: 'right-[15%] bottom-[20%] text-5xl', delay: 0.5 },
  { emoji: '🧙', name: 'Cody', style: 'left-[50%] top-[8%] text-4xl', delay: 1.5 },
]

const features = [
  { emoji: '🏙️', label: 'Hardware City', desc: 'Découvre l\'ordinateur' },
  { emoji: '🌐', label: 'Internet Galaxy', desc: 'Explore le web' },
  { emoji: '💻', label: 'Code Island', desc: 'Apprends à coder' },
  { emoji: '🛡️', label: 'Cyber Academy', desc: 'Protège-toi en ligne' },
  { emoji: '🤖', label: 'AI Lab', desc: "L'intelligence artificielle" },
  { emoji: '⚙️', label: 'Robot Factory', desc: 'Programme des robots' },
  { emoji: '🎨', label: 'Creator Studio', desc: 'Crée et invente' },
]

export function WelcomePage() {
  const navigate = useAppStore((s) => s.navigate)

  return (
    <div className="animated-bg min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Floating background emojis */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {floatingEmojis.map((emoji, i) => (
          <div
            key={i}
            className="float-element absolute text-2xl sm:text-3xl opacity-20 select-none"
            style={{
              left: `${5 + (i * 8) % 90}%`,
              top: `${5 + (i * 11) % 85}%`,
              animationDelay: `${i * 0.5}s`,
            }}
          >
            {emoji}
          </div>
        ))}
      </div>

      {/* Animated clouds */}
      <div className="absolute top-0 left-0 right-0 h-32 pointer-events-none overflow-hidden">
        <div className="cloud w-32 h-10 top-4" style={{ animationDuration: '25s' }}>
          <div className="absolute w-14 h-10 -top-5 left-6 rounded-full bg-white/60"></div>
          <div className="absolute w-10 h-8 -top-3 left-14 rounded-full bg-white/50"></div>
        </div>
        <div className="cloud w-24 h-8 top-16" style={{ animationDuration: '35s', animationDelay: '8s' }}>
          <div className="absolute w-12 h-8 -top-4 left-5 rounded-full bg-white/50"></div>
          <div className="absolute w-8 h-6 -top-2 left-12 rounded-full bg-white/40"></div>
        </div>
      </div>

      {/* Mascots */}
      <div className="absolute inset-0 pointer-events-none hidden sm:block">
        {mascots.map((m, i) => (
          <motion.div
            key={i}
            className={`absolute ${m.style} select-none`}
            animate={{ y: [0, -10, 0], rotate: [-2, 2, -2] }}
            transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: m.delay }}
          >
            {m.emoji}
          </motion.div>
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 text-center max-w-2xl mx-auto">
        {/* Logo & Title */}
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="mb-6"
        >
          <div className="inline-flex items-center justify-center w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-coral to-orange shadow-2xl mb-4">
            <span className="text-5xl sm:text-6xl">🎮</span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-black mb-3"
        >
          <span className="gradient-text">KidTech World</span>
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-lg mx-auto"
        >
          Apprends l&apos;informatique en jouant ! 🚀
          <br />
          <span className="text-base">Pour les enfants de 3 à 12 ans</span>
        </motion.p>

        {/* CTA Button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mb-10"
        >
          <button
            onClick={() => navigate('age-select')}
            className="pulse-glow inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-coral via-pink to-grape text-white font-bold text-xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <span>🚀</span>
            <span>C&apos;est parti !</span>
            <span>✨</span>
          </button>
        </motion.div>

        {/* Feature cards */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 max-w-3xl mx-auto"
        >
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1 + i * 0.1, type: 'spring', stiffness: 300 }}
              className="game-card bg-white/80 backdrop-blur-sm rounded-xl p-3 text-center shadow-md border border-border cursor-default"
            >
              <div className="text-2xl mb-1">{f.emoji}</div>
              <div className="text-xs font-bold text-foreground truncate">{f.label}</div>
              <div className="text-[10px] text-muted-foreground hidden sm:block">{f.desc}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Bottom decorative wave */}
      <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none">
        <svg viewBox="0 0 1440 60" className="w-full h-full" preserveAspectRatio="none">
          <path
            d="M0,30 C360,60 720,0 1080,30 C1260,45 1380,15 1440,30 L1440,60 L0,60 Z"
            fill="rgba(255,107,107,0.08)"
          />
          <path
            d="M0,40 C360,10 720,50 1080,20 C1260,10 1380,40 1440,30 L1440,60 L0,60 Z"
            fill="rgba(77,150,255,0.06)"
          />
        </svg>
      </div>

      {/* Parent access */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="relative z-10 mt-6"
      >
        <button
          onClick={() => navigate('parent-dashboard')}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors underline decoration-dashed underline-offset-4"
        >
          👨‍👩‍👧‍👦 Espace Parents
        </button>
      </motion.div>
    </div>
  )
}
