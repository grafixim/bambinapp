'use client'

import { playFlip, playMatch, playMismatch } from '@/lib/sounds'

import { useState, useMemo, useCallback, useRef } from 'react'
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

export function MemoryGame({ questions, color, emoji, activityName, onFinish }: MemoryGameProps) {
  const [flippedIds, setFlippedIds] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [isChecking, setIsChecking] = useState(false)
  const [gameOver, setGameOver] = useState(false)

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
  const calledFinish = useRef(false)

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
  }, [cards, flippedIds, isChecking])

  // Check game complete via callback pattern
  const checkGameComplete = useCallback(() => {
    if (matchedPairs === totalPairs && totalPairs > 0 && !calledFinish.current) {
      calledFinish.current = true
      setGameOver(true)
      const score = Math.max(0, 100 - (moves - totalPairs) * 5)
      setTimeout(() => onFinish(score, matchedPairs), 800)
    }
  }, [matchedPairs, totalPairs, moves, onFinish])

  // Trigger finish check when matchedPairs changes
  if (matchedPairs === totalPairs && totalPairs > 0 && !calledFinish.current) {
    checkGameComplete()
  }

  const cols = totalPairs <= 6 ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-4 sm:grid-cols-4'

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Stats bar */}
      <div className="flex items-center justify-center gap-6 mb-6">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-md">
          <span className="text-lg">🎯</span>
          <span className="font-bold">{matchedPairs}/{totalPairs} paires</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-md">
          <span className="text-lg">🔄</span>
          <span className="font-bold">{moves} coups</span>
        </div>
      </div>

      {/* Progress */}
      <div className="w-full h-3 rounded-full bg-black/5 mb-6">
        <motion.div
          className="h-full rounded-full progress-fill"
          style={{ backgroundColor: color }}
          animate={{ width: `${(matchedPairs / totalPairs) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Card grid */}
      <div className={`grid ${cols} gap-3`}>
        <AnimatePresence>
          {cards.map((card, i) => {
            const isFlipped = card.isFlipped || card.isMatched
            return (
            <motion.button
              key={card.id}
              initial={{ scale: 0, rotateY: -180 }}
              animate={{ scale: 1, rotateY: 0 }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
              onClick={() => handleCardClick(card.id)}
              disabled={isFlipped || isChecking}
              className="aspect-square rounded-xl overflow-hidden"
              style={{ perspective: '600px' }}
            >
              <div
                className="w-full h-full transition-transform duration-500"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                {/* Front (hidden side) */}
                <div
                  className="absolute inset-0 rounded-xl flex items-center justify-center shadow-lg border-2 border-white/80 cursor-pointer hover:shadow-xl transition-shadow"
                  style={{
                    backfaceVisibility: 'hidden',
                    background: `linear-gradient(135deg, ${color}30, ${color}10)`,
                  }}
                >
                  <span className="text-3xl sm:text-4xl">{card.isMatched ? '✨' : emoji}</span>
                </div>

                {/* Back (revealed side) */}
                <div
                  className={`absolute inset-0 rounded-xl flex items-center justify-center p-2 shadow-lg border-2 ${
                    card.isMatched ? 'border-lime bg-lime/10' : 'border-white/80 bg-white'
                  }`}
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <span className="text-xs sm:text-sm font-bold text-center leading-tight break-words">
                    {card.content}
                  </span>
                </div>
              </div>
            </motion.button>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Completion message */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center mt-6"
          >
            <span className="text-5xl block mb-2">🎉</span>
            <p className="text-xl font-black" style={{ color }}>Toutes les paires trouvées !</p>
            <p className="text-sm text-muted-foreground">En {moves} coups</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
