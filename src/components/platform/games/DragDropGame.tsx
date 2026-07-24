'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { QuestionData } from '@/types'
import { playSelect, playMatch, playMismatch } from '@/lib/sounds'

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
  const [matchedCount, setMatchedCount] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [wrongPair, setWrongPair] = useState<{ q: string; a: string } | null>(null)

  const totalItems = questions.length
  const calledFinish = useRef(false)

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
  }

  const handleDrop = useCallback((e: React.DragEvent, zoneIndex: number) => {
    e.preventDefault()
    const questionId = e.dataTransfer.getData('text/plain')
    if (!questionId) return

    const question = questions.find((q) => q.id === questionId)
    const zone = dropZones[zoneIndex]
    if (!question || !zone || zone.questionId) return

    setAttempts((a) => a + 1)

    const isCorrectMatch = question.correctAnswer === zone.answer

    if (isCorrectMatch) {
      setDropZones((prev) =>
        prev.map((z, i) => i === zoneIndex ? { ...z, questionId, isCorrect: true } : z)
      )
      setMatchedCount((m) => m + 1)
      playMatch()
    } else {
      setDropZones((prev) =>
        prev.map((z, i) => i === zoneIndex ? { ...z, isCorrect: false } : z)
      )
      setWrongPair({ q: question.question, a: zone.answer })
      playMismatch()
      setTimeout(() => {
        setDropZones((prev) => prev.map((z) => ({ ...z, isCorrect: null })))
        setWrongPair(null)
      }, 800)
    }

    setDraggedId(null)
  }, [dropZones, questions])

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
      dataTransfer: { getData: () => selectedQuestion }
    } as unknown as React.DragEvent
    handleDrop(fakeEvent, zoneIndex)
    setSelectedQuestion(null)
  }

  // Check game complete
  useEffect(() => {
    if (matchedCount === totalItems && totalItems > 0 && !calledFinish.current) {
      calledFinish.current = true
      const score = Math.max(0, Math.round(100 * (matchedCount / Math.max(attempts, 1))))
      setTimeout(() => onFinish(score, matchedCount), 500)
    }
  }, [matchedCount, totalItems, attempts, onFinish])

  const progressPercent = (matchedCount / totalItems) * 100

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Stats */}
      <div className="flex items-center justify-center gap-6 mb-4">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-md">
          <span className="text-lg">✅</span>
          <span className="font-bold">{matchedCount}/{totalItems}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-md">
          <span className="text-lg">🔄</span>
          <span className="font-bold">{attempts} essais</span>
        </div>
      </div>

      {/* Progress */}
      <div className="w-full h-3 rounded-full bg-black/5 mb-6">
        <motion.div
          className="h-full rounded-full progress-fill"
          style={{ backgroundColor: color }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.5 }}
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
        <h3 className="text-sm font-bold text-muted-foreground mb-3 text-center">📌 Termes à placer</h3>
        <div className="flex flex-wrap justify-center gap-2">
          {availableQuestions.map((q, i) => (
            <motion.div
              key={q.id}
              layout
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              draggable
              onDragStart={(e) => handleDragStart(e, q.id)}
              onDragEnd={handleDragEnd}
              onClick={() => handleQuestionTap(q.id)}
              className={`px-4 py-3 rounded-xl font-bold text-sm shadow-lg cursor-grab active:cursor-grabbing border-2 transition-all ${
                selectedQuestion === q.id
                  ? 'bg-white ring-2 ring-offset-2'
                  : `border-white/80 bg-white hover:shadow-xl hover:scale-105 ${draggedId === q.id ? 'opacity-50 scale-95' : ''}`
              }`}
              style={selectedQuestion === q.id ? { borderColor: color, '--tw-ring-color': color } as React.CSSProperties : {}}
            >
              {q.question}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Drop zones */}
      <div>
        <h3 className="text-sm font-bold text-muted-foreground mb-3 text-center">🎯 Zone de réponse</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {dropZones.map((zone, i) => (
            <motion.div
              key={zone.answer}
              layout
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              onDrop={(e) => handleDrop(e, i)}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => handleZoneTap(i)}
              className={`rounded-xl p-4 border-2 border-dashed transition-all min-h-[56px] flex items-center justify-center ${
                zone.isCorrect === true
                  ? 'border-lime bg-lime/10 shadow-md'
                  : zone.isCorrect === false
                  ? 'border-coral bg-coral/10'
                  : zone.questionId
                  ? 'bg-white/50'
                  : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100'
              }`}
              style={zone.questionId && zone.isCorrect === null ? { borderColor: `${color}50` } : {}}
            >
              {zone.questionId ? (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="font-bold text-sm"
                >
                  {questions.find((q) => q.id === zone.questionId)?.question}
                  {zone.isCorrect === true && <span className="ml-2">✅</span>}
                  {zone.isCorrect === false && <span className="ml-2">❌</span>}
                </motion.span>
              ) : (
                <span className="text-sm text-muted-foreground">{zone.answer}</span>
              )}
            </motion.div>
          ))}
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
            <span className="font-bold">❌ Pas tout à fait !</span>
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
