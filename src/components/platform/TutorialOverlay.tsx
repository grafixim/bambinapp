'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'

const TUTORIAL_STEPS = [
  {
    emoji: '🎮',
    title: 'Bienvenue dans KidTech World !',
    description: 'Explore un monde magique où tu peux apprendre l\'informatique en jouant ! Chaque jeu est une nouvelle aventure.',
    bgGradient: 'from-coral/20 via-pink/10 to-sky/20',
    animation: { rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] },
  },
  {
    emoji: '👶',
    title: 'Choisis ton groupe d\'âge',
    description: 'Sélectionne ton âge pour des activités adaptées à ton niveau. De 3 à 12 ans, il y a des aventures pour tous !',
    bgGradient: 'from-sky/20 via-lime/10 to-teal/20',
    animation: { y: [0, -10, 0] },
  },
  {
    emoji: '🎨',
    title: 'Crée ton avatar',
    description: 'Choisis un avatar cool et donne-lui un nom. Ton avatar te suivra dans toutes tes aventures !',
    bgGradient: 'from-grape/20 via-pink/10 to-coral/20',
    animation: { scale: [1, 1.15, 1], rotate: [0, 10, -10, 0] },
  },
  {
    emoji: '🗺️',
    title: 'Explore les mondes',
    description: '7 mondes incroyables t\'attendent : Hardware City, Internet Galaxy, Code Island et bien plus ! Chaque monde a des jeux uniques.',
    bgGradient: 'from-lime/20 via-sun/10 to-orange/20',
    animation: { y: [0, -8, 0], rotate: [0, 3, -3, 0] },
  },
  {
    emoji: '⭐',
    title: 'Gagne des récompenses !',
    description: 'Chaque jeu terminé te rapporte des XP, des étoiles et des pièces. Monte en niveau, débloque des succès et deviens un champion !',
    bgGradient: 'from-sun/20 via-coral/10 to-orange/20',
    animation: { scale: [1, 1.2, 1], rotate: [0, 15, -15, 0] },
  },
]

export function TutorialOverlay() {
  const [currentStep, setCurrentStep] = useState(0)
  const showTutorial = useAppStore((s) => s.showTutorial)
  const setShowTutorial = useAppStore((s) => s.setShowTutorial)

  useEffect(() => {
    const seen = localStorage.getItem('kidtech-tutorial-seen')
    if (!seen) {
      setTimeout(() => setShowTutorial(true), 500)
    }
  }, [])

  const handleDismiss = () => {
    localStorage.setItem('kidtech-tutorial-seen', 'true')
    setShowTutorial(false)
  }

  const handleNext = () => {
    if (currentStep < TUTORIAL_STEPS.length - 1) {
      setCurrentStep((s) => s + 1)
    } else {
      handleDismiss()
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1)
    }
  }

  const step = TUTORIAL_STEPS[currentStep]
  const isLast = currentStep === TUTORIAL_STEPS.length - 1
  const isFirst = currentStep === 0

  return (
    <AnimatePresence>
      {showTutorial && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center px-4"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={handleDismiss}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Content */}
          <motion.div
            initial={{ scale: 0.8, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Top gradient area */}
            <div className={`relative bg-gradient-to-br ${step.bgGradient} p-8 sm:p-10 text-center overflow-hidden`}>
              {/* Decorative floating particles */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(6)].map((_, i) => (
                  <span
                    key={i}
                    className="float-emoji text-lg opacity-20"
                    style={{
                      left: `${10 + i * 15}%`,
                      top: `${15 + (i * 13) % 60}%`,
                      animationDuration: `${3 + i * 0.5}s`,
                      animationDelay: `${i * 0.5}s`,
                    }}
                  >
                    {['✨', '💫', '⭐', '🌟', '🎯', '🎪'][i]}
                  </span>
                ))}
              </div>

              {/* Large animated emoji */}
              <motion.div
                key={currentStep}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0, ...step.animation }}
                transition={{
                  scale: { type: 'spring', stiffness: 300 },
                  rotate: { duration: 0.5 },
                  ...(typeof step.animation.y !== 'undefined' ? { y: { duration: 2, repeat: Infinity, ease: 'easeInOut' } } : {}),
                  ...(typeof step.animation.rotate !== 'undefined' ? { rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut' } } : {}),
                  ...(typeof step.animation.scale !== 'undefined' && typeof step.animation.scale === 'object' ? { scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' } } : {}),
                }}
                className="text-7xl sm:text-8xl mb-6 relative z-10"
              >
                {step.emoji}
              </motion.div>

              {/* Title */}
              <motion.h2
                key={`title-${currentStep}`}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="text-2xl sm:text-3xl font-black text-foreground relative z-10"
              >
                {step.title}
              </motion.h2>
            </div>

            {/* Description */}
            <div className="p-6 sm:p-8">
              <motion.p
                key={`desc-${currentStep}`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-center text-muted-foreground text-sm sm:text-base leading-relaxed mb-6"
              >
                {step.description}
              </motion.p>

              {/* Progress dots */}
              <div className="flex justify-center gap-2 mb-6">
                {TUTORIAL_STEPS.map((_, i) => (
                  <motion.button
                    key={i}
                    onClick={() => setCurrentStep(i)}
                    whileHover={{ scale: 1.3 }}
                    className={`rounded-full transition-all duration-300 ${
                      i === currentStep
                        ? 'w-8 h-3 bg-gradient-to-r from-coral to-pink'
                        : i < currentStep
                        ? 'w-3 h-3 bg-coral/40'
                        : 'w-3 h-3 bg-gray-200'
                    }`}
                    aria-label={`Étape ${i + 1}`}
                  />
                ))}
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center gap-3">
                {!isFirst && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePrev}
                    className="flex-1 py-3 rounded-xl font-bold text-muted-foreground bg-muted hover:bg-muted/80 transition-colors"
                  >
                    ← Précédent
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleNext}
                  className={`flex-1 py-3 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all ${
                    isLast
                      ? 'bg-gradient-to-r from-coral via-pink to-grape'
                      : 'bg-gradient-to-r from-coral to-orange'
                  }`}
                >
                  {isLast ? '🚀 C\'est parti !' : 'Suivant →'}
                </motion.button>
              </div>

              {/* Skip */}
              <button
                onClick={handleDismiss}
                className="w-full mt-3 text-sm text-muted-foreground/60 hover:text-muted-foreground transition-colors"
              >
                Passer le tutoriel
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
