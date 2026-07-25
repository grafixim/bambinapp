'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { QuestionData, GameResult } from '@/types'
import { playSelect, playMatch, playMismatch } from '@/lib/sounds'

// Deterministic PRNG
const seedRand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

// Fisher-Yates shuffle with seed
const shuffleWithSeed = (arr: string[], seed: number): string[] => {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(seedRand(seed + i) * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Ensure scrambled is different from original
const scrambleWord = (word: string, seed: number): string[] => {
  const letters = word.toUpperCase().split('')
  let shuffled = shuffleWithSeed(letters, seed)
  let attempts = 0
  while (shuffled.join('') === word.toUpperCase() && attempts < 20) {
    shuffled = shuffleWithSeed(letters, seed + attempts + 100)
    attempts++
  }
  return shuffled
}

// Tile color palette
const TILE_COLORS = [
  'from-[#FF6B6B] to-[#FF8E8E]',  // coral
  'from-[#4D96FF] to-[#6BA8FF]',  // sky
  'from-[#6BCB77] to-[#8ED9A0]',  // lime
  'from-[#9B59B6] to-[#B370CF]',  // grape
  'from-[#FFD93D] to-[#FFE066]',  // sun
  'from-[#FF9A3C] to-[#FFB366]',  // orange
  'from-[#FF85A1] to-[#FF9FB8]',  // pink
  'from-[#2EC4B6] to-[#52D4C8]',  // teal
]

interface ScrambleGameProps {
  questions: QuestionData[]
  color: string
  emoji: string
  activityName: string
  onFinish: (result: GameResult) => void
}

export function ScrambleGame({ questions, color, emoji, activityName, onFinish }: ScrambleGameProps) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedTiles, setSelectedTiles] = useState<number[]>([])
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([])
  const [wordCompleted, setWordCompleted] = useState(false)
  const [wordScore, setWordScore] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [showWrong, setShowWrong] = useState(false)
  const [calledFinish, setCalledFinish] = useState(false)
  const totalWords = Math.min(5, questions.length)
  const totalScoreRef = useRef(0)
  const correctCountRef = useRef(0)

  const currentQuestion = questions[currentIdx]
  const answer = currentQuestion?.correctAnswer?.toUpperCase().replace(/\s/g, '') || ''
  const answerLetters = answer.split('')

  // Initialize scrambled letters for current word
  useEffect(() => {
    if (!currentQuestion) return
    const word = currentQuestion.correctAnswer?.toUpperCase().replace(/\s/g, '') || ''
    const shuffled = scrambleWord(word, currentIdx * 1000 + 42)
    setScrambledLetters(shuffled)
    setSelectedTiles([])
    setWordCompleted(false)
    setWordScore(0)
    setAttempts(0)
    setShowWrong(false)
  }, [currentIdx, currentQuestion])

  const handleTileTap = useCallback((letterIdx: number) => {
    if (wordCompleted || selectedTiles.includes(letterIdx)) return

    playSelect()
    setSelectedTiles(prev => [...prev, letterIdx])
    setAttempts(prev => prev + 1)
  }, [wordCompleted, selectedTiles])

  const handleAnswerSlotTap = useCallback((slotIdx: number) => {
    if (wordCompleted) return

    playSelect()
    setSelectedTiles(prev => prev.filter((_, i) => i !== slotIdx))
  }, [wordCompleted])

  // Check if the current selection is complete
  useEffect(() => {
    if (selectedTiles.length === answerLetters.length && answerLetters.length > 0) {
      const selectedWord = selectedTiles.map(i => scrambledLetters[i]).join('')
      if (selectedWord === answer) {
        // Correct!
        playMatch()
        setWordCompleted(true)
        const wordPoints = Math.max(10, 50 - attempts * 5)
        setWordScore(wordPoints)
        totalScoreRef.current += wordPoints
        correctCountRef.current += 1
      } else {
        // Wrong - shake and reset
        playMismatch()
        setShowWrong(true)
        setTimeout(() => {
          setSelectedTiles([])
          setShowWrong(false)
        }, 800)
      }
    }
  }, [selectedTiles, scrambledLetters, answer, answerLetters.length, attempts])

  // Advance to next word or finish
  const handleNext = useCallback(() => {
    if (currentIdx + 1 >= totalWords) {
      // Finish game
      if (!calledFinish) {
        setCalledFinish(true)
        const score = Math.round((totalScoreRef.current / (totalWords * 50)) * 100)
        const stars = score >= 90 ? 3 : score >= 70 ? 2 : score >= 40 ? 1 : 0
        onFinish({
          activityId: '',
          score,
          starsEarned: stars,
          xpGained: score,
          coinsGained: Math.floor(score / 5),
          completed: true,
        })
      }
    } else {
      setCurrentIdx(prev => prev + 1)
    }
  }, [currentIdx, totalWords, calledFinish, onFinish])

  const progressPercent = ((currentIdx + (wordCompleted ? 1 : 0)) / totalWords) * 100

  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <motion.span
            className="text-6xl block mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🧩
          </motion.span>
          <p className="text-lg font-bold text-muted-foreground">Chargement du jeu...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[70vh] flex flex-col items-center px-4 py-6">
      {/* Progress bar */}
      <div className="w-full max-w-md mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold text-muted-foreground">
            Mot {currentIdx + 1} / {totalWords}
          </span>
          <span className="text-sm font-bold" style={{ color }}>
            {Math.round(progressPercent)}%
          </span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full progress-bar-gradient"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Activity name badge */}
      <div className="mb-4 px-4 py-1.5 rounded-full bg-white/80 shadow-md border border-gray-100">
        <span className="text-sm font-bold" style={{ color }}>
          {emoji} {activityName}
        </span>
      </div>

      {/* Question / Clue */}
      <motion.div
        key={`q-${currentIdx}`}
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md mb-6 text-center"
      >
        <div className="bg-white rounded-2xl shadow-lg p-5 border-2" style={{ borderColor: `${color}30` }}>
          <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color }}>
            🔎 Devine le mot
          </p>
          <p className="text-lg sm:text-xl font-bold leading-relaxed">
            {currentQuestion.question}
          </p>
          {currentQuestion.hint && (
            <p className="text-sm text-muted-foreground mt-2 italic">
              💡 {currentQuestion.hint}
            </p>
          )}
        </div>
      </motion.div>

      {/* Word length indicator */}
      <div className="flex gap-1.5 mb-6 justify-center">
        {answerLetters.map((_, i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-full"
            style={{
              backgroundColor: i < selectedTiles.length ? color : '#E5E7EB',
            }}
          />
        ))}
      </div>

      {/* Answer slots */}
      <div className="flex gap-2 mb-8 justify-center flex-wrap max-w-md">
        {answerLetters.map((letter, i) => {
          const isSelected = i < selectedTiles.length
          const selectedLetter = isSelected ? scrambledLetters[selectedTiles[i]] : ''
          return (
            <motion.div
              key={`slot-${currentIdx}-${i}`}
              className={`w-12 h-14 sm:w-14 sm:h-16 rounded-xl flex items-center justify-center text-2xl sm:text-3xl font-black border-3 transition-all duration-200 ${
                isSelected
                  ? 'text-white shadow-lg'
                  : 'bg-gray-50 border-gray-200 border-dashed'
              }`}
              style={isSelected ? {
                backgroundColor: color,
                borderColor: color,
                cursor: 'pointer',
              } : {
                borderColor: '#E5E7EB',
              }}
              animate={
                wordCompleted
                  ? { scale: [1, 1.1, 1], rotate: [0, -3, 3, 0] }
                  : showWrong
                    ? { x: [0, -8, 8, -4, 4, 0] }
                    : {}
              }
              transition={{ duration: wordCompleted ? 0.5 : 0.4 }}
              onClick={() => isSelected ? handleAnswerSlotTap(i) : undefined}
            >
              {selectedLetter}
            </motion.div>
          )
        })}
      </div>

      {/* Scrambled letter tiles */}
      <div className="flex gap-2 mb-6 justify-center flex-wrap max-w-md">
        {scrambledLetters.map((letter, i) => {
          const isUsed = selectedTiles.includes(i)
          const tileColor = TILE_COLORS[i % TILE_COLORS.length]
          return (
            <motion.button
              key={`tile-${currentIdx}-${i}`}
              className={`w-12 h-14 sm:w-14 sm:h-16 rounded-xl flex items-center justify-center text-2xl sm:text-3xl font-black shadow-md bg-gradient-to-br ${tileColor} text-white border-2 border-white/30 transition-all duration-200 ${
                isUsed
                  ? 'opacity-30 scale-90 pointer-events-none'
                  : 'hover:scale-110 hover:shadow-xl active:scale-95 cursor-pointer'
              }`}
              initial={{ scale: 0, rotate: -180 }}
              animate={isUsed ? { scale: 0.9, opacity: 0.3 } : { scale: 1, rotate: 0 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 20,
                delay: i * 0.05,
              }}
              whileHover={!isUsed ? { y: -4 } : {}}
              whileTap={!isUsed ? { scale: 0.9 } : {}}
              onClick={() => handleTileTap(i)}
              disabled={isUsed || wordCompleted}
              type="button"
            >
              {letter}
            </motion.button>
          )
        })}
      </div>

      {/* Wrong answer feedback */}
      <AnimatePresence>
        {showWrong && (
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            className="text-red-500 font-bold text-lg mb-4"
          >
            🔄 Essaie encore !
          </motion.div>
        )}
      </AnimatePresence>

      {/* Word completed celebration */}
      <AnimatePresence>
        {wordCompleted && (
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="text-center"
          >
            {/* Sparkle effects */}
            <div className="flex justify-center gap-3 mb-3">
              {['✨', '🌟', '⭐', '🎉', '✨'].map((sparkle, i) => (
                <motion.span
                  key={i}
                  className="text-2xl"
                  initial={{ scale: 0, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ delay: i * 0.1, type: 'spring', stiffness: 400 }}
                >
                  {sparkle}
                </motion.span>
              ))}
            </div>

            <div className="text-3xl font-black mb-2" style={{ color }}>
              ✅ {answer} !
            </div>
            <div className="text-sm text-muted-foreground mb-4">
              +{wordScore} points
            </div>

            {currentIdx + 1 < totalWords ? (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNext}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-coral to-pink text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all squish cursor-pointer"
                type="button"
              >
                Suivant →
              </motion.button>
            ) : (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNext}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-lime to-teal text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all squish cursor-pointer"
                type="button"
              >
                🏆 Terminer !
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
