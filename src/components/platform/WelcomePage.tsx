'use client'

import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { useEffect, useState, useRef } from 'react'
import { playWhoosh, playFanfare, initAudio } from '@/lib/sounds'

const floatingEmojis = ['💻', '🎮', '🚀', '🤖', '🧩', '🌟', '🎨', '🔧', '🖥️', '⌨️', '🌐', '🛡️']
const mascots = [
  { emoji: '🤖', style: 'left-[8%] top-[15%] text-5xl', delay: 0 },
  { emoji: '🐱', style: 'right-[10%] top-[20%] text-4xl', delay: 1 },
  { emoji: '🦄', style: 'left-[15%] bottom-[25%] text-3xl', delay: 2 },
  { emoji: '🐉', style: 'right-[15%] bottom-[20%] text-5xl', delay: 0.5 },
  { emoji: '🧙', style: 'left-[50%] top-[8%] text-4xl', delay: 1.5 },
]

const features = [
  { emoji: '🏙️', label: 'Hardware City', desc: 'Découvre l\'ordinateur', color: '#FF6B6B' },
  { emoji: '🌐', label: 'Internet Galaxy', desc: 'Explore le web', color: '#4D96FF' },
  { emoji: '💻', label: 'Code Island', desc: 'Apprends à coder', color: '#6BCB77' },
  { emoji: '🛡️', label: 'Cyber Academy', desc: 'Protège-toi en ligne', color: '#9B59B6' },
  { emoji: '🤖', label: 'AI Lab', desc: "L'intelligence artificielle", color: '#FF9A3C' },
  { emoji: '⚙️', label: 'Robot Factory', desc: 'Programme des robots', color: '#2EC4B6' },
  { emoji: '🎨', label: 'Creator Studio', desc: 'Crée et invente', color: '#FF85A1' },
]

// Deterministic pseudo-random based on index to avoid hydration mismatch
const seedRand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
const COLORS = ['#FF6B6B', '#FFD93D', '#4D96FF', '#6BCB77', '#9B59B6', '#FF85A1']
const particles = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  size: `${Math.round(4 + seedRand(i + 1) * 8)}px`,
  left: seedRand(i + 11) * 100,
  delay: seedRand(i + 21) * 15,
  duration: 10 + seedRand(i + 31) * 20,
  color: COLORS[Math.floor(seedRand(i + 41) * 6)],
}))

// Star field dots (deterministic)
const starFieldDots = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  left: seedRand(i + 100) * 100,
  top: seedRand(i + 200) * 100,
  delay: seedRand(i + 300) * 5,
  duration: 2 + seedRand(i + 400) * 4,
  size: `${Math.max(1, Math.round(1 + seedRand(i + 500) * 2))}px`,
}))

// Stats to show below CTA
const statsData = [
  { emoji: '👦👧', value: 1250, label: 'Petits explorateurs', color: '#FF6B6B' },
  { emoji: '🌍', value: 7, label: 'Mondes à découvrir', color: '#4D96FF' },
  { emoji: '🎮', value: 42, label: 'Activités amusantes', color: '#6BCB77' },
]

// Count-up number component using useEffect (client-side only)
function CountUpNumber({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [display, setDisplay] = useState(0)
  const hasStarted = useRef(false)

  useEffect(() => {
    if (hasStarted.current) return
    hasStarted.current = true
    const startTime = Date.now()
    const startVal = 0

    const tick = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(startVal + (target - startVal) * eased)
      setDisplay(current)
      if (progress < 1) {
        requestAnimationFrame(tick)
      }
    }
    // Delay start slightly for visual effect
    const timer = setTimeout(() => requestAnimationFrame(tick), 500)
    return () => clearTimeout(timer)
  }, [target, duration])

  return <>{display.toLocaleString('fr-FR')}</>
}

export function WelcomePage() {
  const navigate = useAppStore((s) => s.navigate)
  const [mounted, setMounted] = useState(false)

  // Init audio on mount
  useEffect(() => { initAudio(); setMounted(true) }, [])

  return (
    <div className="animated-bg gradient-mesh page-enter min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Star field background - client only to avoid hydration mismatch */}
      <div className="star-field">
        {mounted && starFieldDots.map((dot) => (
          <div
            key={dot.id}
            className="star-field-dot"
            style={{
              left: `${dot.left}%`,
              top: `${dot.top}%`,
              animationDelay: `${dot.delay}s`,
              animationDuration: `${dot.duration}s`,
              width: dot.size,
              height: dot.size,
            }}
          />
        ))}
      </div>

      {/* Morph blobs */}
      <div className="morph-blob parallax-blob" style={{ top: '10%', left: '5%', animationDelay: '0s' }} />
      <div className="morph-blob parallax-blob" style={{ top: '60%', right: '5%', background: 'linear-gradient(135deg, rgba(77,150,255,0.12), rgba(107,203,119,0.12))', animationDelay: '-3s', width: '250px', height: '250px' }} />
      <div className="morph-blob parallax-blob" style={{ bottom: '10%', left: '30%', background: 'linear-gradient(135deg, rgba(255,217,61,0.1), rgba(155,89,182,0.1))', animationDelay: '-5s', width: '200px', height: '200px' }} />

      {/* Floating background emojis - client only */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {mounted && floatingEmojis.map((emoji, i) => (
          <div
            key={i}
            className="float-element absolute text-2xl sm:text-3xl opacity-20 select-none trail-effect"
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

      {/* Particle background - client only */}
      <div className="particles-bg">
        {mounted && particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              backgroundColor: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Bubbles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="bubble"
            style={{
              width: 10 + i * 8,
              height: 10 + i * 8,
              left: `${10 + i * 20}%`,
              bottom: '-20px',
              animationDelay: `${i * 4}s`,
              animationDuration: `${15 + i * 3}s`,
            }}
          />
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
            className={`absolute ${m.style} select-none squish`}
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
          <div className="inline-flex items-center justify-center w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-coral to-orange shadow-2xl mb-4 rainbow-border float-shadow glow-ring">
            <motion.span
              className="text-5xl sm:text-6xl"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              🎮
            </motion.span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-black mb-3 glow-text"
        >
          <span className="rainbow-text">BambinApp</span>
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-lg sm:text-xl text-muted-foreground mb-2 max-w-lg mx-auto"
        >
          <span className="text-base sm:text-lg font-bold bg-gradient-to-r from-coral to-grape bg-clip-text text-transparent">L&apos;univers tech des tout petits</span>
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-muted-foreground/70 mb-1"
        >
          Pour les enfants de 3 à 12 ans
        </motion.p>

        {/* Typing subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="text-sm text-gradient-animate font-bold mb-8 typing-cursor"
        >
          Quiz • Memory • Drag & Drop • Matching
        </motion.p>

        {/* CTA Button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mb-8 glass-card rounded-3xl p-2 inline-block"
        >
          <motion.button
            onClick={() => navigate('age-select')}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            className="magnetic-btn breathe inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-coral via-pink to-grape text-white font-bold text-xl shadow-xl hover:shadow-2xl transition-shadow gradient-shift squish"
          >
            <motion.span animate={{ y: [0, -3, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>🚀</motion.span>
            <span>C&apos;est parti !</span>
            <span>✨</span>
          </motion.button>
        </motion.div>

        {/* Animated Stats Counter */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.75 }}
          className="mb-10"
        >
          <div className="inline-flex flex-wrap justify-center gap-4 sm:gap-6">
            {statsData.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.8 + i * 0.15, type: 'spring', stiffness: 300 }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70 backdrop-blur-sm shadow-md border border-border/30 magic-sparkle"
              >
                <span className="text-xl">{stat.emoji}</span>
                <div className="text-left">
                  <div className="text-lg font-black" style={{ color: stat.color }}>
                    <CountUpNumber target={stat.value} />
                  </div>
                  <div className="text-[10px] text-muted-foreground leading-tight">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Feature cards */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 max-w-3xl mx-auto"
        >
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1.1 + i * 0.1, type: 'spring', stiffness: 300 }}
              whileHover={{ scale: 1.08, y: -4 }}
              className="game-card card-tilt ribbon bg-white/80 backdrop-blur-sm rounded-xl p-3 text-center shadow-md border border-border/50 cursor-default world-card-shine squish"
            >
              <motion.span
                className="text-2xl mb-1 block"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2 + i * 0.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
              >
                {f.emoji}
              </motion.span>
              <div className="text-xs font-bold text-foreground truncate">{f.label}</div>
              <div className="text-[10px] text-muted-foreground hidden sm:block">{f.desc}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Game types showcase */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-8 flex flex-wrap justify-center gap-2"
        >
          {['🧠 Quiz', '🃏 Memory', '🎯 Drag & Drop', '🔗 Matching'].map((g, i) => (
            <motion.span
              key={g}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 2.2 + i * 0.1, type: 'spring' }}
              className="px-3 py-1 rounded-full bg-white/70 shadow-sm text-xs font-bold text-muted-foreground pop-in squish"
              style={{ animationDelay: `${2.2 + i * 0.1}s` }}
            >
              {g}
            </motion.span>
          ))}
        </motion.div>
      </div>

      {/* Bottom decorative wave - 3 layers */}
      <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none">
        <svg viewBox="0 0 1440 80" className="w-full h-full" preserveAspectRatio="none">
          <path d="M0,50 C240,80 480,10 720,40 C960,70 1200,20 1440,50 L1440,80 L0,80 Z" fill="rgba(107,203,119,0.08)" />
          <path d="M0,55 C360,25 720,70 1080,35 C1260,20 1380,55 1440,40 L1440,80 L0,80 Z" fill="rgba(77,150,255,0.06)" />
          <path d="M0,65 C240,40 480,75 720,50 C960,30 1200,65 1440,45 L1440,80 L0,80 Z" fill="rgba(255,107,107,0.06)" />
        </svg>
      </div>

      {/* Parent access */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5 }}
        className="relative z-10 mt-4"
      >
        <div className="neon-border rounded-xl p-2">
          <button
            onClick={() => navigate('parent-dashboard')}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors underline decoration-dashed underline-offset-4"
          >
            👨‍👩‍👧‍👦 Espace Parents
          </button>
        </div>
      </motion.div>
    </div>
  )
}
