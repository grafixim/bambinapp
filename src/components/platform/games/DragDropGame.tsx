'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { QuestionData } from '@/types'
import { playSelect, playMatch, playMismatch, playWin } from '@/lib/sounds'

interface DragDropGameProps {
  questions: QuestionData[]
  color: string
  emoji: string
  activityName: string
  onFinish: (score: number, correctCount: number) => void
}

interface DropZone {
  answer: string
  questionId: string | null
  isCorrect: boolean | null
}

interface XPPopup {
  id: number
  x: number
  y: number
}

const CARD_COLORS = [
  '#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF',
  '#FF9A3C', '#9B59B6', '#FF6B9D', '#00D2D3',
]

export function DragDropGame({ questions, color, emoji, activityName, onFinish }: DragDropGameProps) {
  const shuffledQuestions = useMemo(() => {
    const shuffled = [...questions]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }, [questions])

  const shuffledAnswers = useMemo(() => {
    const answers = questions.map((q) => q.correctAnswer)
    const shuffled = [...answers]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }, [questions])

  const [dropZones, setDropZones] = useState<DropZone[]>(
    shuffledAnswers.map((answer) => ({ answer, questionId: null, isCorrect: null }))
  )
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [hoveredZone, setHoveredZone] = useState<number | null>(null)
  const [matchedCount, setMatchedCount] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [wrongPair, setWrongPair] = useState<{ q: string; a: string } | null>(null)
  const [shakingZone, setShakingZone] = useState<number | null>(null)
  const [xpPopups, setXpPopups] = useState<XPPopup[]>([])
  const [showCelebration, setShowCelebration] = useState(false)
  const [firstTryCorrect, setFirstTryCorrect] = useState(0)
  const [zoneAttempts, setZoneAttempts] = useState<Record<number, number>>({})

  const totalItems = questions.length
  const calledFinish = useRef(false)
  const xpIdRef = useRef(0)

  const availableQuestions = shuffledQuestions.filter(
    (q) => !dropZones.some((z) => z.questionId === q.id)
  )

  const handleDragStart = (e: React.DragEvent, questionId: string) => {
    playSelect()
    setDraggedId(questionId)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', questionId)
  }

  const handleDragEnd = () => {
    setDraggedId(null)
    setHoveredZone(null)
  }

  const showXPPopup = useCallback((zoneIndex: number) => {
    const zoneEl = document.getElementById(`dropzone-${zoneIndex}`)
    if (zoneEl) {
      const rect = zoneEl.getBoundingClientRect()
      const id = xpIdRef.current++
      setXpPopups((prev) => [...prev, { id, x: rect.left + rect.width / 2, y: rect.top }])
      setTimeout(() => {
        setXpPopups((prev) => prev.filter((p) => p.id !== id))
      }, 1100)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent, zoneIndex: number) => {
    e.preventDefault()
    const questionId = e.dataTransfer.getData('text/plain')
    if (!questionId) return

    const question = questions.find((q) => q.id === questionId)
    const zone = dropZones[zoneIndex]
    if (!question || !zone || zone.questionId) return

    setAttempts((a) => a + 1)
    setZoneAttempts((prev) => ({
      ...prev,
      [zoneIndex]: (prev[zoneIndex] || 0) + 1,
    }))

    const isCorrectMatch = question.correctAnswer === zone.answer

    if (isCorrectMatch) {
      setDropZones((prev) =>
        prev.map((z, i) => (i === zoneIndex ? { ...z, questionId, isCorrect: true } : z))
      )
      setMatchedCount((m) => m + 1)
      playMatch()
      showXPPopup(zoneIndex)

      // Track first-try correct
      if (!zoneAttempts[zoneIndex] || zoneAttempts[zoneIndex] === 0) {
        setFirstTryCorrect((c) => c + 1)
      }
    } else {
      setDropZones((prev) =>
        prev.map((z, i) => (i === zoneIndex ? { ...z, isCorrect: false } : z))
      )
      setWrongPair({ q: question.question, a: zone.answer })
      setShakingZone(zoneIndex)
      playMismatch()
      setTimeout(() => {
        setDropZones((prev) => prev.map((z) => ({ ...z, isCorrect: null })))
        setWrongPair(null)
        setShakingZone(null)
      }, 800)
    }

    setDraggedId(null)
    setHoveredZone(null)
  }, [dropZones, questions, showXPPopup, zoneAttempts])

  // Tap-to-select alternative for mobile
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null)

  const handleQuestionTap = (questionId: string) => {
    playSelect()
    setSelectedQuestion(questionId === selectedQuestion ? null : questionId)
  }

  const handleZoneTap = (zoneIndex: number) => {
    if (!selectedQuestion) return
    const fakeEvent = {
      preventDefault: () => {},
      dataTransfer: { getData: () => selectedQuestion },
    } as unknown as React.DragEvent
    handleDrop(fakeEvent, zoneIndex)
    setSelectedQuestion(null)
  }

  // Check game complete
  useEffect(() => {
    if (matchedCount === totalItems && totalItems > 0 && !calledFinish.current) {
      calledFinish.current = true
      playWin()
      setShowCelebration(true)
      const score = Math.max(0, Math.round(100 * (matchedCount / Math.max(attempts, 1))))
      setTimeout(() => {
        onFinish(score, matchedCount)
      }, 4000)
    }
  }, [matchedCount, totalItems, attempts, onFinish])

  const progressPercent = (matchedCount / totalItems) * 100

  return (
    <div className="w-full max-w-2xl mx-auto relative">
      {/* XP Popups (portal-like, fixed position) */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {xpPopups.map((popup) => (
          <div
            key={popup.id}
            className="xp-popup absolute font-bold text-lg pointer-events-none"
            style={{
              left: popup.x - 20,
              top: popup.y - 20,
              color: '#6BCB77',
              textShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }}
          >
            +10 XP ✨
          </div>
        ))}
      </div>

      {/* Celebration overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center rounded-2xl bg-white/90 backdrop-blur-sm"
            style={{ backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="text-center p-8"
            >
              {/* Animated stars */}
              <div className="flex justify-center gap-3 mb-4">
                {['⭐', '🌟', '⭐'].map((star, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: i * 0.15, type: 'spring', stiffness: 300 }}
                    className="text-4xl star-burst"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  >
                    {star}
                  </motion.span>
                ))}
              </div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-2xl font-extrabold mb-2"
                style={{ color }}
              >
                Bravo ! 🎉
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-muted-foreground text-sm mb-4"
              >
                Tu as tout trouvé !
              </motion.p>

              {/* Stats */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="flex justify-center gap-6 mb-4"
              >
                <div className="text-center">
                  <div className="text-2xl font-extrabold" style={{ color }}>{attempts}</div>
                  <div className="text-xs text-muted-foreground">essais</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-extrabold text-lime">{firstTryCorrect}</div>
                  <div className="text-xs text-muted-foreground">correct du 1er coup</div>
                </div>
              </motion.div>

              {/* Confetti emojis */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="text-2xl tracking-widest"
              >
                🎊 🎈 🎁 🎊 🎈 🎁
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats bar */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-md"
        >
          <span className="text-lg">✅</span>
          <span className="font-bold">{matchedCount}/{totalItems}</span>
        </motion.div>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-md"
        >
          <span className="text-lg">🔄</span>
          <span className="font-bold">{attempts} essais</span>
        </motion.div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-3 rounded-full bg-black/5 mb-6 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{
            backgroundColor: color,
            backgroundSize: '200% 100%',
            backgroundImage: `linear-gradient(90deg, ${color}, ${color}dd, ${color})`,
          }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>

      {/* Instructions */}
      <div className="text-center mb-4">
        <p className="text-sm text-muted-foreground">
          🖱️ Glisse les termes vers la bonne réponse ou tape pour sélectionner
        </p>
      </div>

      {/* Draggable questions */}
      <div className="mb-6">
        <h3 className="text-sm font-bold text-muted-foreground mb-3 text-center">
          📌 Termes à placer
        </h3>
        <div className="flex flex-wrap justify-center gap-2">
          <AnimatePresence>
            {availableQuestions.map((q, i) => {
              const isSelected = selectedQuestion === q.id
              const isDragged = draggedId === q.id
              const borderColor = CARD_COLORS[i % CARD_COLORS.length]

              return (
                <motion.div
                  key={q.id}
                  layout
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: isDragged ? 0.92 : 1,
                    opacity: isDragged ? 0.4 : 1,
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ delay: i * 0.05, type: 'spring', stiffness: 300, damping: 25 }}
                  draggable
                  onDragStart={(e) => handleDragStart(e, q.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleQuestionTap(q.id)}
                  className={`
                    px-4 py-3 rounded-xl font-bold text-sm shadow-lg cursor-grab active:cursor-grabbing
                    border-2 border-white/80 bg-white transition-all select-none
                    ${isSelected ? 'pulse-ring shadow-xl' : 'hover:shadow-xl hover:scale-105'}
                  `}
                  style={{
                    borderLeftWidth: '5px',
                    borderLeftColor: borderColor,
                    ...(isSelected ? { borderColor: color, color } : {}),
                  }}
                >
                  {q.question}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Drop zones */}
      <div>
        <h3 className="text-sm font-bold text-muted-foreground mb-3 text-center">
          🎯 Zone de réponse
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {dropZones.map((zone, i) => {
            const isHovered = hoveredZone === i && !zone.questionId && draggedId
            const isShaking = shakingZone === i

            return (
              <motion.div
                key={zone.answer}
                id={`dropzone-${i}`}
                layout
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.08 }}
                onDrop={(e) => handleDrop(e, i)}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (!zone.questionId) setHoveredZone(i)
                }}
                onDragLeave={() => setHoveredZone(null)}
                onClick={() => handleZoneTap(i)}
                className={`
                  relative rounded-xl p-4 border-2 border-dashed transition-all min-h-[56px]
                  flex items-center justify-center overflow-hidden
                  ${
                    zone.isCorrect === true
                      ? 'border-lime bg-lime/10 shadow-md'
                      : zone.isCorrect === false
                      ? 'border-coral bg-coral/10'
                      : isHovered
                      ? 'border-orange-400 bg-orange-50 glow-pulse'
                      : zone.questionId
                      ? 'bg-white/50'
                      : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100'
                  }
                  ${isShaking ? 'shake' : ''}
                `}
                style={
                  zone.questionId && zone.isCorrect === null
                    ? { borderColor: `${color}50` }
                    : undefined
                }
              >
                {/* Target indicator for empty zones when dragging */}
                {isHovered && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <div className="target-indicator text-2xl opacity-30">🎯</div>
                  </motion.div>
                )}

                {zone.questionId ? (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                    className="font-bold text-sm flex items-center gap-2 relative z-10"
                  >
                    {questions.find((q) => q.id === zone.questionId)?.question}
                    {zone.isCorrect === true && (
                      <motion.span
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 400 }}
                        className="text-green-500 text-lg"
                      >
                        ✓
                      </motion.span>
                    )}
                    {zone.isCorrect === false && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-coral text-lg"
                      >
                        ✗
                      </motion.span>
                    )}
                  </motion.span>
                ) : (
                  <span className="text-sm text-muted-foreground relative z-10">{zone.answer}</span>
                )}

                {/* Visual connection line indicator for matched pairs */}
                {zone.isCorrect === true && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="absolute bottom-0 left-0 right-0 h-1 origin-left"
                    style={{ backgroundColor: '#6BCB77' }}
                  />
                )}
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Wrong pair feedback */}
      <AnimatePresence>
        {wrongPair && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-3 rounded-xl bg-coral/10 border border-coral/30 text-center text-sm"
          >
            <span className="font-bold">Essaie encore ! 🤔</span>
            <br />
            <span className="text-muted-foreground">
              &ldquo;{wrongPair.q}&rdquo; ne correspond pas à &ldquo;{wrongPair.a}&rdquo;
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
