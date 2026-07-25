'use client'

import { motion } from 'framer-motion'

interface GameTutorialProps {
  gameType: 'quiz' | 'memory' | 'dragdrop' | 'matching' | 'puzzle' | 'scramble'
  onStart: () => void
  onSkip: () => void
  color: string
  activityName: string
  emoji: string
}

const TUTORIALS: Record<string, {
  title: string
  steps: { emoji: string; text: string }[]
  cta: string
}> = {
  quiz: {
    title: 'Comment jouer au Quiz ?',
    steps: [
      { emoji: '📖', text: 'Lis attentivement la question' },
      { emoji: '👆', text: 'Choisis la bonne réponse parmi les 4 options' },
      { emoji: '⭐', text: 'Plusieurs réponses correctes = plus d\'étoiles !' },
      { emoji: '💡', text: 'Apprends de tes erreurs avec les explications' },
    ],
    cta: '🚀 Je suis prêt !',
  },
  memory: {
    title: 'Comment jouer au Memory ?',
    steps: [
      { emoji: '🔄', text: 'Retourne 2 cartes pour trouver les paires' },
      { emoji: '✅', text: 'Si les cartes correspondent, elles restent retournées' },
      { emoji: '❌', text: 'Sinon, elles se retournent à nouveau' },
      { emoji: '⏱️', text: 'Trouve toutes les paires le plus vite possible !' },
    ],
    cta: '🚀 À moi de jouer !',
  },
  dragdrop: {
    title: 'Comment jouer au Drag & Drop ?',
    steps: [
      { emoji: '🖱️', text: 'Glisse un terme vers la bonne zone de réponse' },
      { emoji: '📱', text: 'Sur mobile, tape d\'abord un terme puis une zone' },
      { emoji: '✅', text: 'Une correspondance correcte disparaît' },
      { emoji: '🏆', text: 'Place tous les termes correctement pour gagner !' },
    ],
    cta: '🚀 C\'est parti !',
  },
  matching: {
    title: 'Comment jouer au Matching ?',
    steps: [
      { emoji: '👈', text: 'Tape une question dans la colonne de gauche' },
      { emoji: '👉', text: 'Puis tape sa réponse dans la colonne de droite' },
      { emoji: '✅', text: 'Les paires correctes sont marquées d\'un coche' },
      { emoji: '🎯', text: 'Trouve toutes les correspondances !' },
    ],
    cta: '🚀 Je commence !',
  },
  puzzle: {
    title: 'Comment jouer au Puzzle ?',
    steps: [
      { emoji: '🔤', text: 'Remets les lettres dans le bon ordre' },
      { emoji: '⌨️', text: 'Tape les lettres une par une pour former le mot' },
      { emoji: '💡', text: 'Utilise les indices si tu es bloqué' },
      { emoji: '⭐', text: 'Plus tu es rapide, plus tu gagnes d\'étoiles !' },
    ],
    cta: '🚀 Je suis prêt !',
  },
  scramble: {
    title: 'Comment jouer aux Mots Mélangés ?',
    steps: [
      { emoji: '👀', text: 'Lis l\'indice et devine le mot caché' },
      { emoji: '👆', text: 'Tape les lettres mélangées dans le bon ordre' },
      { emoji: '↩️', text: 'Tape une lettre déjà placée pour la remettre' },
      { emoji: '⭐', text: 'Moins tu fais d\'essais, plus tu gagnes de points !' },
    ],
    cta: '🚀 Je devine !',
  },
}

export function GameTutorial({ gameType, onStart, onSkip, color, activityName, emoji }: GameTutorialProps) {
  const tutorial = TUTORIALS[gameType] || TUTORIALS.quiz

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[90] flex items-center justify-center px-4"
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onSkip}
      />

      {/* Content */}
      <motion.div
        initial={{ scale: 0.7, y: 50, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.8, y: 30, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Top gradient area */}
        <div
          className="relative p-6 sm:p-8 text-center overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${color}20, ${color}08)`,
          }}
        >
          {/* Decorative particles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {['✨', '💫', '⭐', '🌟'].map((e, i) => (
              <span
                key={i}
                className="float-emoji text-lg opacity-20"
                style={{
                  left: `${15 + i * 25}%`,
                  top: `${20 + (i * 17) % 50}%`,
                  animationDuration: `${3 + i * 0.7}s`,
                  animationDelay: `${i * 0.6}s`,
                }}
              >
                {e}
              </span>
            ))}
          </div>

          {/* Activity name badge */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 shadow-sm backdrop-blur-sm mb-4 relative z-10"
          >
            <span className="text-xl">{emoji}</span>
            <span className="text-sm font-bold" style={{ color }}>{activityName}</span>
          </motion.div>

          {/* Large animated emoji */}
          <motion.div
            key={gameType}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0, y: [0, -8, 0] }}
            transition={{
              scale: { type: 'spring', stiffness: 300 },
              rotate: { duration: 0.5 },
              y: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="text-6xl sm:text-7xl mb-4 relative z-10"
          >
            {gameType === 'quiz' ? '🧠' : gameType === 'memory' ? '🃏' : gameType === 'dragdrop' ? '🎯' : gameType === 'matching' ? '🔗' : gameType === 'scramble' ? '🔤' : '🧩'}
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="text-xl sm:text-2xl font-black text-foreground relative z-10"
          >
            {tutorial.title}
          </motion.h2>
        </div>

        {/* Steps */}
        <div className="p-5 sm:p-6">
          <div className="space-y-3 mb-5">
            {tutorial.steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-start gap-3 p-3 rounded-xl bg-gray-50/80"
              >
                <motion.span
                  className="text-2xl shrink-0 mt-0.5"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
                >
                  {step.emoji}
                </motion.span>
                <div className="flex items-center gap-2 flex-1">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: color }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-sm text-foreground">{step.text}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Start button */}
          <motion.button
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onStart}
            className="w-full py-3.5 rounded-2xl text-white font-black text-lg shadow-lg hover:shadow-xl transition-shadow"
            style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
          >
            {tutorial.cta}
          </motion.button>

          {/* Skip */}
          <button
            onClick={onSkip}
            className="w-full mt-2 text-sm text-muted-foreground/60 hover:text-muted-foreground transition-colors"
          >
            Passer le tutoriel
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
