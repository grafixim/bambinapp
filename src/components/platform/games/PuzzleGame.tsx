'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { QuestionData } from '@/types'
import { playSelect, playMatch, playMismatch } from '@/lib/sounds'

// Deterministic pseudo-random number generator
const seedRand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

// Color palette for letter tiles (kid-friendly, cycling)
const TILE_COLORS = [
  { bg: '#FF6B6B', border: '#FF5252' }, // coral
  { bg: '#FFD93D', border: '#F0C829' }, // sun
  { bg: '#6BCB77', border: '#5BB867' }, // lime
  { bg: '#4D96FF', border: '#3A85EE' }, // sky
  { bg: '#FF9A3C', border: '#EE8830' }, // orange
  { bg: '#9B59B6', border: '#8E48A9' }, // grape
  { bg: '#FF85A1', border: '#EE7490' }, // pink
  { bg: '#2EC4B6', border: '#25B0A3' }, // teal
]

interface PuzzleGameProps {
  questions: QuestionData[]
  color: string
  emoji: string
  activityName: string
  onFinish: (score: number, correctCount: number) => void
}

interface LetterTile {
  letter: string
  id: number
  colorIndex: number
}

export function PuzzleGame({ questions, color, emoji, activityName, onFinish }: PuzzleGameProps) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [selectedLetters, setSelectedLetters] = useState<LetterTile[]>([])
  const [availableTiles, setAvailableTiles] = useState<LetterTile[]>([])
  const [wrongShake, setWrongShake] = useState(false)
  const [wordComplete, setWordComplete] = useState(false)
  const [completedWords, setCompletedWords] = useState<number>([])
  const [wordAttempts, setWordAttempts] = useState<number[]>([])
  const [currentAttempts, setCurrentAttempts] = useState(0)
  const calledFinish = useRef(false)

  // Get the word to spell (correctAnswer)
  const targetWord = questions[currentWordIndex]?.correctAnswer || ''

  // Clean and normalize the word (uppercase, letters only)
  const cleanWord = useMemo(() => {
    return targetWord
      .toUpperCase()
      .replace(/[^A-ZÀÂÉÈÊËÎÏÔÙÛÜÇÆŒ]/g, '')
      .split('')
  }, [targetWord])

  // Generate scrambled tiles using deterministic seed
  const generateTiles = useCallback((word: string[]): LetterTile[] => {
    if (word.length === 0) return []
    // Use the currentWordIndex as seed base for determinism
    const baseSeed = currentWordIndex * 1000 + word.reduce((acc, ch) => acc + ch.charCodeAt(0), 0)

    // Create tiles
    const tiles: LetterTile[] = word.map((letter, i) => ({
      letter,
      id: i,
      colorIndex: i % TILE_COLORS.length,
    }))

    // Shuffle using Fisher-Yates with seedRand
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(seedRand(baseSeed + i * 37 + i) * (i + 1))
      ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
    }

    // Ensure it's actually scrambled (not identical to original)
    const isIdentical = tiles.every((t, i) => t.letter === word[i])
    if (isIdentical && tiles.length > 1) {
      // Simple swap of first two
      ;[tiles[0], tiles[1]] = [tiles[1], tiles[0]]
    }

    return tiles
  }, [currentWordIndex])

  // Initialize tiles for current word
  useEffect(() => {
    const tiles = generateTiles(cleanWord)
    setAvailableTiles(tiles)
    setSelectedLetters([])
    setWordComplete(false)
    setCurrentAttempts(0)
  }, [currentWordIndex, cleanWord, generateTiles])

  // Progress
  const totalWords = questions.length
  const solvedCount = completedWords.length
  const progressPercent = totalWords > 0 ? (solvedCount / totalWords) * 100 : 0

  // Handle tapping a letter tile
  const handleTileTap = useCallback((tile: LetterTile) => {
    if (wordComplete) return
    playSelect()

    const nextIndex = selectedLetters.length
    const expectedLetter = cleanWord[nextIndex]

    if (tile.letter === expectedLetter) {
      // Correct letter!
      playMatch()
      const newSelected = [...selectedLetters, tile]
      setSelectedLetters(newSelected)
      setAvailableTiles((prev) => prev.filter((t) => t.id !== tile.id))

      if (newSelected.length === cleanWord.length) {
        // Word complete!
        setWordComplete(true)
        setCompletedWords((prev) => [...prev, currentWordIndex])
        setWordAttempts((prev) => [...prev, currentAttempts])
      }
    } else {
      // Wrong letter - shake
      playMismatch()
      setWrongShake(true)
      setCurrentAttempts((a) => a + 1)
      setTimeout(() => setWrongShake(false), 600)
    }
  }, [selectedLetters, cleanWord, wordComplete, currentWordIndex, currentAttempts])

  // Handle tapping a selected letter to remove it
  const handleSelectedTap = useCallback((index: number) => {
    if (wordComplete || index === undefined) return
    playSelect()
    const removed = selectedLetters[index]
    setSelectedLetters((prev) => prev.filter((_, i) => i !== index))
    setAvailableTiles((prev) => [...prev, removed])
  }, [selectedLetters, wordComplete])

  // Auto-advance to next word
  useEffect(() => {
    if (wordComplete) {
      const timer = setTimeout(() => {
        if (currentWordIndex < totalWords - 1) {
          setCurrentWordIndex((i) => i + 1)
        }
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [wordComplete, currentWordIndex, totalWords])

  // Game complete
  useEffect(() => {
    if (solvedCount === totalWords && totalWords > 0 && !calledFinish.current) {
      calledFinish.current = true
      // Calculate score based on total attempts
      const totalAttempts = wordAttempts.reduce((a, b) => a + b, 0)
      const avgAttemptsPerWord = totalAttempts / totalWords
      // Perfect = 0 wrong attempts, score 100. Each wrong attempt reduces score slightly
      const score = Math.max(0, Math.round(100 - avgAttemptsPerWord * 15))
      setTimeout(() => onFinish(score, solvedCount), 1200)
    }
  }, [solvedCount, totalWords, wordAttempts, onFinish])

  // Get current question for the clue
  const currentQuestion = questions[currentWordIndex]

  // Determine which letters are "slots" for the answer display
  const answerSlots = cleanWord.map((letter, i) => {
    if (i < selectedLetters.length) {
      return { letter, filled: true, justFilled: false }
    }
    return { letter: '', filled: false, justFilled: false }
  })

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Stats bar */}
      <div className="flex items-center justify-center gap-4 mb-3">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-md">
          <span className="text-lg">🧩</span>
          <span className="font-bold">{solvedCount}/{totalWords}</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white shadow-md">
          <span className="text-lg">🎯</span>
          <span className="font-bold text-sm">Mot {currentWordIndex + 1}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-3 rounded-full bg-black/5 mb-5">
        <motion.div
          className="h-full rounded-full progress-fill"
          style={{ backgroundColor: color }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Question / Clue */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentWordIndex}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Clue card */}
          <div
            className="rounded-2xl p-5 sm:p-6 shadow-xl mb-5 text-center"
            style={{
              background: `linear-gradient(135deg, ${color}12, ${color}06)`,
              border: `2px solid ${color}30`,
            }}
          >
            <div
              className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-3"
              style={{ backgroundColor: `${color}18`, color }}
            >
              💡 Indice
            </div>
            <h2 className="text-lg sm:text-xl font-black leading-relaxed">
              {currentQuestion?.question}
            </h2>
            {currentQuestion?.imageHint && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="inline-block text-5xl mt-3"
              >
                {currentQuestion.imageHint}
              </motion.span>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Answer slots (where letters go) */}
      <div className="flex justify-center gap-2 mb-6 flex-wrap">
        {answerSlots.map((slot, i) => {
          const letter = i < selectedLetters.length ? selectedLetters[i].letter : ''
          const isLastFilled = i === selectedLetters.length - 1 && wordComplete

          return (
            <motion.div
              key={i}
              animate={
                wrongShake
                  ? {
                      x: [0, -8, 8, -8, 8, 0],
                      transition: { duration: 0.5 },
                    }
                  : {}
              }
              className="relative"
            >
              <div
                className={`w-11 h-11 sm:w-13 sm:h-13 rounded-xl flex items-center justify-center text-xl sm:text-2xl font-black border-2 border-dashed transition-all duration-300 ${
                  letter
                    ? wordComplete
                      ? 'border-lime bg-lime/20 text-lime'
                      : 'border-transparent'
                    : 'border-gray-300 bg-gray-50'
                }`}
                style={
                  letter && !wordComplete
                    ? {
                        backgroundColor: selectedLetters[i]?.colorIndex !== undefined
                          ? `${TILE_COLORS[selectedLetters[i].colorIndex % TILE_COLORS.length].bg}20`
                          : `${color}20`,
                        borderColor: selectedLetters[i]?.colorIndex !== undefined
                          ? `${TILE_COLORS[selectedLetters[i].colorIndex % TILE_COLORS.length].bg}`
                          : color,
                        color: selectedLetters[i]?.colorIndex !== undefined
                          ? `${TILE_COLORS[selectedLetters[i].colorIndex % TILE_COLORS.length].border}`
                          : color,
                        borderStyle: 'solid',
                      }
                    : undefined
                }
                onClick={() => {
                  if (letter) handleSelectedTap(i)
                }}
              >
                {letter ? (
                  <motion.span
                    key={`filled-${i}`}
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  >
                    {letter}
                  </motion.span>
                ) : (
                  <span className="text-gray-300 text-sm">
                    {i + 1}
                  </span>
                )}
                {isLastFilled && (
                  <motion.div
                    className="absolute -inset-1 rounded-xl"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: [0.6, 0], scale: [1, 1.3] }}
                    transition={{ duration: 0.8, repeat: 1 }}
                    style={{ boxShadow: `0 0 12px 4px ${color}60` }}
                  />
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Letter tiles to tap */}
      <div className="flex justify-center gap-2 sm:gap-3 flex-wrap mb-4">
        {availableTiles.map((tile, i) => (
          <motion.button
            key={`tile-${tile.id}`}
            initial={{ scale: 0, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{
              delay: i * 0.04,
              type: 'spring',
              stiffness: 400,
              damping: 18,
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleTileTap(tile)}
            disabled={wordComplete}
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-xl sm:text-2xl font-black text-white shadow-lg active:shadow-md transition-shadow select-none"
            style={{
              backgroundColor: TILE_COLORS[tile.colorIndex % TILE_COLORS.length].bg,
              border: `3px solid ${TILE_COLORS[tile.colorIndex % TILE_COLORS.length].border}`,
              boxShadow: `0 4px 12px ${TILE_COLORS[tile.colorIndex % TILE_COLORS.length].bg}40`,
            }}
          >
            {tile.letter}
          </motion.button>
        ))}
      </div>

      {/* Wrong feedback */}
      <AnimatePresence>
        {wrongShake && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <span className="inline-block px-4 py-2 rounded-xl bg-coral/10 border border-coral/30 text-sm font-bold text-coral">
              ❌ Essaie encore !
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Word complete celebration */}
      <AnimatePresence>
        {wordComplete && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className="text-center mt-4"
          >
            <motion.span
              initial={{ y: -10, scale: 0 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ delay: 0.1, type: 'spring' }}
              className="inline-block text-5xl mb-2"
            >
              ✨
            </motion.span>
            <p className="text-lg font-black" style={{ color }}>
              Bravo ! 🎉
            </p>
            {currentWordIndex < totalWords - 1 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-sm text-muted-foreground mt-1"
              >
                Mot suivant...
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game complete */}
      <AnimatePresence>
        {solvedCount === totalWords && totalWords > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="text-center mt-6"
          >
            <motion.span
              initial={{ y: -20, scale: 0 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
              className="inline-block text-6xl mb-3"
            >
              🏆
            </motion.span>
            <p className="text-2xl font-black" style={{ color }}>
              Tous les mots trouvés !
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Calcul du résultat...
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
