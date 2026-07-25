'use client'

import { playFlip, playMatch, playMismatch } from '@/lib/sounds'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { QuestionData } from '@/types'

interface MemoryGameProps {
  questions: QuestionData[]
  color: string
  emoji: string
  activityName: string
  onFinish: (score: number, correctCount: number) => void
}

interface CardItem {
  id: string
  pairId: string
  content: string
  type: 'question' | 'answer'
  isFlipped: boolean
  isMatched: boolean
}

interface SparkleParticle {
  id: string
  x: number
  y: number
  emoji: string
}

const CELEBRATION_EMOJIS = ['⭐', '🌟', '✨', '🎉', '🎊', '💫', '🏆', '🥳']
const SPARKLE_EMOJIS = ['✨', '💫', '⭐', '🌟']

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function MemoryGame({ questions, color, emoji, activityName, onFinish }: MemoryGameProps) {
  const [flippedIds, setFlippedIds] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [isChecking, setIsChecking] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [sparkles, setSparkles] = useState<SparkleParticle[]>([])
  const [justMatchedPairId, setJustMatchedPairId] = useState<string | null>(null)
  const [showCelebration, setShowCelebration] = useState(false)
  const [celebrationParticles, setCelebrationParticles] = useState<SparkleParticle[]>([])

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const calledFinish = useRef(false)

  // Build card pairs from questions
  const initialCards = useMemo(() => {
    const pairs = questions.map((q, i) => {
      const pairId = `pair-${i}`
      return [
        { id: `q-${i}`, pairId, content: q.question, type: 'question' as const, isFlipped: false, isMatched: false },
        { id: `a-${i}`, pairId, content: q.correctAnswer, type: 'answer' as const, isFlipped: false, isMatched: false },
      ]
    })
    const flat = pairs.flat()
    for (let i = flat.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[flat[i], flat[j]] = [flat[j], flat[i]]
    }
    return flat
  }, [questions])

  const [cards, setCards] = useState<CardItem[]>(initialCards)

  const totalPairs = questions.length

  // Timer
  useEffect(() => {
    if (moves > 0 && !gameOver) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1)
      }, 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [moves, gameOver])

  // Generate sparkle particles when a pair is matched
  const spawnSparkles = useCallback((pairId: string) => {
    const newSparkles: SparkleParticle[] = Array.from({ length: 6 }, (_, i) => ({
      id: `sparkle-${pairId}-${i}-${Date.now()}`,
      x: 30 + Math.random() * 40,
      y: 20 + Math.random() * 60,
      emoji: SPARKLE_EMOJIS[Math.floor(Math.random() * SPARKLE_EMOJIS.length)],
    }))
    setSparkles((prev) => [...prev, ...newSparkles])
    setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => !newSparkles.find((ns) => ns.id === s.id)))
    }, 900)
  }, [])

  // Generate celebration confetti when game is won
  const spawnCelebration = useCallback(() => {
    const particles: SparkleParticle[] = Array.from({ length: 20 }, (_, i) => ({
      id: `confetti-${i}-${Date.now()}`,
      x: 5 + Math.random() * 90,
      y: 10 + Math.random() * 20,
      emoji: CELEBRATION_EMOJIS[Math.floor(Math.random() * CELEBRATION_EMOJIS.length)],
    }))
    setCelebrationParticles(particles)
    setTimeout(() => setCelebrationParticles([]), 2000)
  }, [])

  const handleCardClick = useCallback((cardId: string) => {
    if (isChecking) return

    const card = cards.find((c) => c.id === cardId)
    if (!card || card.isFlipped || card.isMatched) return

    // Flip the card
    setCards((prev) => prev.map((c) => c.id === cardId ? { ...c, isFlipped: true } : c))
    playFlip()

    const newFlipped = [...flippedIds, cardId]
    setFlippedIds(newFlipped)

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1)
      setIsChecking(true)

      const first = cards.find((c) => c.id === newFlipped[0])!
      const second = cards.find((c) => c.id === newFlipped[1])!

      if (first.pairId === second.pairId && first.type !== second.type) {
        // Match found!
        setTimeout(() => {
          playMatch()
          setCards((prev) => prev.map((c) =>
            c.pairId === first.pairId ? { ...c, isMatched: true } : c
          ))
          setMatchedPairs((m) => m + 1)
          setFlippedIds([])
          setIsChecking(false)
          setJustMatchedPairId(first.pairId)
          spawnSparkles(first.pairId)
          setTimeout(() => setJustMatchedPairId(null), 700)
        }, 600)
      } else {
        // No match
        playMismatch()
        setTimeout(() => {
          setCards((prev) => prev.map((c) =>
            newFlipped.includes(c.id) ? { ...c, isFlipped: false } : c
          ))
          setFlippedIds([])
          setIsChecking(false)
        }, 1000)
      }
    }
  }, [cards, flippedIds, isChecking, spawnSparkles])

  // Check game complete via callback pattern
  const checkGameComplete = useCallback(() => {
    if (matchedPairs === totalPairs && totalPairs > 0 && !calledFinish.current) {
      calledFinish.current = true
      setGameOver(true)
      setShowCelebration(true)
      spawnCelebration()
      const score = Math.max(0, 100 - (moves - totalPairs) * 5)
      setTimeout(() => onFinish(score, matchedPairs), 2000)
    }
  }, [matchedPairs, totalPairs, moves, onFinish, spawnCelebration])

  // Trigger finish check when matchedPairs changes
  if (matchedPairs === totalPairs && totalPairs > 0 && !calledFinish.current) {
    checkGameComplete()
  }

  // Dynamic grid columns based on pair count
  const getGridCols = () => {
    const totalCards = totalPairs * 2
    if (totalCards <= 8) return 'grid-cols-2 sm:grid-cols-4'
    if (totalCards <= 12) return 'grid-cols-3 sm:grid-cols-4'
    if (totalCards <= 16) return 'grid-cols-4 sm:grid-cols-4'
    return 'grid-cols-4 sm:grid-cols-5 lg:grid-cols-6'
  }

  // Get matched pairs data for the "Found pairs" section
  const foundPairsList = useMemo(() => {
    return questions.map((q, i) => ({
      pairId: `pair-${i}`,
      question: q.question,
      answer: q.correctAnswer,
      isFound: cards.some((c) => c.pairId === `pair-${i}` && c.isMatched),
    }))
  }, [questions, cards])

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Stats bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-5">
        <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-white shadow-md border border-black/5">
          <span className="text-base sm:text-lg">🎯</span>
          <span className="font-bold text-sm sm:text-base">{matchedPairs}/{totalPairs} paires</span>
        </div>
        <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-white shadow-md border border-black/5">
          <span className="text-base sm:text-lg">🔄</span>
          <span className="font-bold text-sm sm:text-base">{moves} coups</span>
        </div>
        <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-white shadow-md border border-black/5">
          <span className="text-base sm:text-lg ticking-timer">⏱️</span>
          <span className="font-bold text-sm sm:text-base tabular-nums">{formatTime(elapsedTime)}</span>
        </div>
      </div>

      {/* Progress */}
      <div className="w-full h-3 rounded-full bg-black/5 mb-6 overflow-hidden">
        <motion.div
          className="h-full rounded-full shimmer-progress"
          style={{ backgroundColor: color }}
          animate={{ width: `${(matchedPairs / totalPairs) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Card grid */}
      <div className={`grid ${getGridCols()} gap-2.5 sm:gap-3`}>
        <AnimatePresence>
          {cards.map((card, i) => {
            const isFlipped = card.isFlipped || card.isMatched
            const isJustMatched = justMatchedPairId === card.pairId

            // Generate gradient for card back based on card index
            const gradientAngle = (i * 45) % 360
            const isQuestionType = card.type === 'question'

            return (
              <motion.button
                key={card.id}
                initial={{ scale: 0, rotateY: -180 }}
                animate={{ scale: 1, rotateY: 0 }}
                transition={{ delay: i * 0.04, type: 'spring', stiffness: 300, damping: 20 }}
                onClick={() => handleCardClick(card.id)}
                disabled={isFlipped || isChecking}
                className={`relative aspect-[3/4] rounded-xl overflow-hidden card-hover-lift min-h-[44px] ${
                  !isFlipped && !card.isMatched ? 'cursor-pointer' : 'cursor-default'
                }`}
                style={{ perspective: '1000px' }}
                aria-label={isFlipped ? card.content : `Carte face cachée ${i + 1}`}
              >
                {/* Sparkle overlay on match */}
                <AnimatePresence>
                  {isJustMatched && sparkles.map((sparkle) => (
                    <span
                      key={sparkle.id}
                      className="absolute sparkle-burst text-xl sm:text-2xl z-20 pointer-events-none"
                      style={{ left: `${sparkle.x}%`, top: `${sparkle.y}%` }}
                    >
                      {sparkle.emoji}
                    </span>
                  ))}
                </AnimatePresence>

                <div
                  className={`w-full h-full transition-transform duration-500 ${isJustMatched ? 'match-celebrate' : ''}`}
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Front (hidden side) */}
                  <div
                    className="absolute inset-0 rounded-xl flex items-center justify-center border-2 border-white/80"
                    style={{
                      backfaceVisibility: 'hidden',
                      background: `linear-gradient(${gradientAngle}deg, ${color}40, ${color}15, ${color}25)`,
                      boxShadow: !card.isMatched
                        ? `0 4px 12px ${color}20, 0 2px 4px rgba(0,0,0,0.06)`
                        : 'none',
                    }}
                  >
                    {/* Decorative pattern for card back */}
                    <div className="absolute inset-1 rounded-lg border border-white/20" />
                    <span className="text-2xl sm:text-3xl drop-shadow-sm">
                      {card.isMatched ? '✨' : emoji}
                    </span>
                    {/* Subtle corner decorations */}
                    {!card.isMatched && (
                      <>
                        <span className="absolute top-1.5 left-1.5 text-[8px] sm:text-[10px] opacity-30">•</span>
                        <span className="absolute top-1.5 right-1.5 text-[8px] sm:text-[10px] opacity-30">•</span>
                        <span className="absolute bottom-1.5 left-1.5 text-[8px] sm:text-[10px] opacity-30">•</span>
                        <span className="absolute bottom-1.5 right-1.5 text-[8px] sm:text-[10px] opacity-30">•</span>
                      </>
                    )}
                  </div>

                  {/* Back (revealed side) */}
                  <div
                    className={`absolute inset-0 rounded-xl flex flex-col items-center justify-center p-2 sm:p-3 shadow-lg border-2 ${
                      card.isMatched
                        ? 'border-lime-400 bg-gradient-to-br from-lime-50 to-emerald-50'
                        : isQuestionType
                          ? 'border-white/80 bg-gradient-to-br from-white to-gray-50'
                          : 'border-white/80 bg-gradient-to-br from-white to-gray-50'
                    }`}
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  >
                    {/* Type badge */}
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold mb-1.5 ${
                      card.type === 'question'
                        ? 'bg-sky-100 text-sky-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {card.type === 'question' ? '❓ Question' : '💡 Réponse'}
                    </span>
                    <span className="text-[11px] sm:text-sm font-bold text-center leading-snug break-words text-gray-700">
                      {card.content}
                    </span>
                    {card.isMatched && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 text-sm bg-lime-400 rounded-full w-5 h-5 flex items-center justify-center shadow"
                      >
                        ✓
                      </motion.span>
                    )}
                  </div>
                </div>
              </motion.button>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Found pairs section */}
      <div className="mt-6">
        <h3 className="text-sm font-bold text-gray-500 mb-3 flex items-center gap-2">
          <span>🧩</span>
          <span>Paires trouvées ({matchedPairs}/{totalPairs})</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
          <AnimatePresence>
            {foundPairsList.map((pair, idx) => (
              <motion.div
                key={pair.pairId}
                initial={{ opacity: 0, y: 10 }}
                animate={{
                  opacity: pair.isFound ? 1 : 0.4,
                  y: 0,
                  scale: pair.isFound ? 1 : 0.98,
                }}
                transition={{ delay: idx * 0.05, duration: 0.3 }}
                className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all duration-300 ${
                  pair.isFound
                    ? 'bg-lime-50 border-lime-200 shadow-sm'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <span className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm font-black bg-white shadow-sm border border-gray-100">
                  {pair.isFound ? '✅' : '⬜'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-semibold truncate ${pair.isFound ? 'text-gray-800' : 'text-gray-400'}`}>
                    {pair.question}
                  </p>
                  {pair.isFound && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="text-[10px] text-gray-500 truncate mt-0.5"
                    >
                      ↔ {pair.answer}
                    </motion.p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Celebration animation */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />

            {/* Celebration card */}
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
              className="relative bg-white rounded-3xl p-8 sm:p-10 shadow-2xl text-center max-w-sm mx-4"
            >
              {/* Confetti particles */}
              {celebrationParticles.map((p) => (
                <span
                  key={p.id}
                  className="absolute text-xl sm:text-2xl memory-confetti z-10"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  {p.emoji}
                </span>
              ))}

              <motion.div
                animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                className="text-6xl sm:text-7xl mb-4"
              >
                🏆
              </motion.div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-2xl sm:text-3xl font-black mb-2"
                style={{ color }}
              >
                Bravo !
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-gray-600 font-semibold mb-4"
              >
                Toutes les paires trouvées !
              </motion.p>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-center gap-4 text-sm text-gray-500"
              >
                <span className="flex items-center gap-1">
                  🔄 <strong>{moves}</strong> coups
                </span>
                <span className="text-gray-300">|</span>
                <span className="flex items-center gap-1">
                  ⏱️ <strong>{formatTime(elapsedTime)}</strong>
                </span>
              </motion.div>

              {/* Star rating based on moves efficiency */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex items-center justify-center gap-1 mt-4"
              >
                {Array.from({ length: 3 }, (_, i) => {
                  const threshold = totalPairs * (i + 1)
                  const earned = moves <= threshold + totalPairs
                  return (
                    <span
                      key={i}
                      className={`text-2xl ${earned ? 'star-filled' : 'star-empty'}`}
                    >
                      ★
                    </span>
                  )
                })}
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
