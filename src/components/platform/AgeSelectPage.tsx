'use client'

import { useRef, useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { AGE_GROUPS } from '@/types'

// Skills learned per age group
const SKILLS: Record<string, string> = {
  '3-4 ans': '🖱️ Souris • 🎨 Couleurs • 🔢 Nombres',
  '5-6 ans': '🧠 Mémoire • 🔤 Lettres • 🎵 Sons',
  '7-8 ans': '💻 Bases code • 🧩 Logique • 🔎 Recherche',
  '9-10 ans': '🐍 Variables • 🔄 Boucles • 📊 Données',
  '11-12 ans': '🛡️ Sécurité • 🤖 IA • 🌐 Réseaux',
}

// Floating emojis per age group theme
const FLOATING_EMOJIS: string[][] = [
  ['🌈', '🦋', '🎨', '🎈', '🍼', '🌸', '🧸', '🍭'],
  ['🚗', '🏠', '🐶', '📖', '⭐', '🔑', '🌳', '🍓'],
  ['💻', '🧩', '🎮', '🔬', '📐', '🔧', '💡', '🔍'],
  ['🐍', '🤖', '⚡', '🧠', '🌐', '📊', '🛠️', '🎯'],
  ['🚀', '🛡️', '🔐', '🌐', '🤖', '⚡', '🧬', '🌍'],
]

function AgeCard({
  group,
  index,
  onSelect,
  isRecommended,
}: {
  group: (typeof AGE_GROUPS)[number]
  index: number
  onSelect: (age: number) => void
  isRecommended: boolean
}) {
  const cardRef = useRef<HTMLButtonElement>(null)
  const [isHovered, setIsHovered] = useState(false)

  // 3D tilt motion values
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  // Spring-damped rotation transforms for smooth 3D tilt
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), {
    stiffness: 300,
    damping: 30,
  })
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 300,
    damping: 30,
  })

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
    setIsHovered(false)
  }

  return (
    <motion.button
      ref={cardRef}
      key={group.label}
      initial={{
        scale: 0,
        opacity: 0,
        rotate: index % 2 === 0 ? -8 : 8,
        y: 60,
      }}
      animate={{
        scale: 1,
        opacity: 1,
        rotate: 0,
        y: 0,
      }}
      transition={{
        delay: 0.15 + index * 0.12,
        type: 'spring',
        stiffness: 200,
        damping: 15,
      }}
      whileHover={{
        scale: 1.08,
        y: -8,
      }}
      whileTap={{
        scale: 0.95,
        rotate: 0,
        y: 0,
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(group.range[0])}
      className="relative overflow-hidden rounded-2xl p-6 text-center shadow-lg transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral"
      style={{
        transformStyle: 'preserve-3d',
        rotateX,
        rotateY,
        background: `linear-gradient(135deg, ${group.color}40, ${group.color}20)`,
        // Glowing shadow on hover
        boxShadow: isHovered
          ? `0 8px 32px ${group.color}50, 0 4px 16px ${group.color}30, 0 0 0 1px ${group.color}60`
          : `0 2px 8px rgba(0,0,0,0.08)`,
      }}
    >
      {/* Shimmer gradient border on hover */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        animate={isHovered
          ? { opacity: [0, 1, 0], backgroundPosition: ['0% 0%', '200% 200%'] }
          : { opacity: 0 }
        }
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'linear',
        }}
        style={{
          background: `linear-gradient(135deg, transparent 30%, ${group.color}80 50%, transparent 70%)`,
          backgroundSize: '200% 200%',
          borderRadius: 'inherit',
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
          padding: '2px',
        }}
      />

      {/* Floating theme emojis in card background */}
      {FLOATING_EMOJIS[index]?.map((emoji, ei) => (
        <motion.span
          key={ei}
          className="absolute text-base pointer-events-none select-none"
          style={{
            left: `${10 + (ei * 12) % 80}%`,
            top: `${10 + (ei * 18) % 70}%`,
            opacity: isHovered ? 0.35 : 0.12,
          }}
          animate={{
            y: [0, -10, 0],
            rotate: [0, 10, -10, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 2.5 + (ei % 3) * 0.5,
            repeat: Infinity,
            delay: ei * 0.15,
            ease: 'easeInOut',
          }}
        >
          {emoji}
        </motion.span>
      ))}

      {/* Recommended badge */}
      {isRecommended && (
        <motion.div
          initial={{ scale: 0, y: -10 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ delay: 0.5 + index * 0.12, type: 'spring', stiffness: 300 }}
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full text-[10px] font-black text-white shadow-lg whitespace-nowrap"
          style={{
            background: `linear-gradient(135deg, ${group.color}, ${group.color}CC)`,
          }}
        >
          ⭐ Recommandé
        </motion.div>
      )}

      {/* Main content */}
      <div className="relative z-10">
        {/* Animated emoji mascot */}
        <motion.div
          className="text-5xl mb-3"
          animate={{
            y: [0, -8, 0],
            rotate: [0, 6, -6, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: index * 0.2,
          }}
          whileHover={{
            rotate: [0, 0, 0],
            scale: 1.2,
            y: -12,
          }}
        >
          {group.emoji}
        </motion.div>

        {/* Age label */}
        <div className="text-xl font-black mb-1" style={{ color: group.color }}>
          {group.label}
        </div>

        {/* Description */}
        <div className="text-xs text-muted-foreground leading-relaxed">{group.description}</div>

        {/* Decorative circle */}
        <div
          className="absolute -bottom-2 -right-2 w-16 h-16 rounded-full opacity-20"
          style={{ backgroundColor: group.color }}
        />
      </div>

      {/* Hover tooltip with skills */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 right-0 -bottom-2 translate-y-full z-30 mx-2"
          >
            <div
              className="rounded-xl p-2.5 shadow-xl border text-center text-[10px] sm:text-xs font-medium text-foreground"
              style={{
                background: `linear-gradient(135deg, ${group.color}15, ${group.color}05)`,
                borderColor: `${group.color}40`,
              }}
            >
              <div className="font-bold mb-0.5" style={{ color: group.color }}>
                Tu vas apprendre :
              </div>
              <div className="opacity-80">{SKILLS[group.label]}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

export function AgeSelectPage() {
  const navigate = useAppStore((s) => s.navigate)
  const setSelectedAge = useAppStore((s) => s.setSelectedAge)
  const currentChild = useAppStore((s) => s.currentChild)

  const handleSelect = (age: number) => {
    setSelectedAge(age)
    navigate('create-profile')
  }

  // Determine if any age group matches the current child's age
  const getRecommendedIndex = (): number | null => {
    if (!currentChild) return null
    const idx = AGE_GROUPS.findIndex(
      (g) => currentChild.age >= g.range[0] && currentChild.age <= g.range[1]
    )
    return idx >= 0 ? idx : null
  }

  const recommendedIndex = getRecommendedIndex()

  return (
    <div className="animated-bg page-enter min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Floating background emojis */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {FLOATING_EMOJIS.flat().map((emoji, i) => (
          <motion.span
            key={i}
            className="absolute text-2xl opacity-[0.06] select-none"
            style={{
              left: `${(i * 7.3) % 95}%`,
              top: `${(i * 11.7) % 90}%`,
            }}
            animate={{
              y: [0, -20, 0],
              x: [0, 10, 0],
              rotate: [0, 15, -15, 0],
            }}
            transition={{
              duration: 4 + (i % 4),
              repeat: Infinity,
              delay: i * 0.3,
              ease: 'easeInOut',
            }}
          >
            {emoji}
          </motion.span>
        ))}
      </div>

      <div className="max-w-3xl mx-auto w-full text-center relative z-10">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          {AGE_GROUPS.map((group, i) => (
            <AgeCard
              key={group.label}
              group={group}
              index={i}
              onSelect={handleSelect}
              isRecommended={i === recommendedIndex}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
