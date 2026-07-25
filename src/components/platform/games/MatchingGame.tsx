'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { QuestionData } from '@/types'
import { playSelect, playMatch, playMismatch } from '@/lib/sounds'

interface MatchingGameProps {
  questions: QuestionData[]
  color: string
  emoji: string
  activityName: string
  onFinish: (score: number, correctCount: number) => void
}

export function MatchingGame({ questions, color, emoji, activityName, onFinish }: MatchingGameProps) {
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null)
  const [matchedPairs, setMatchedPairs] = useState<Set<string>>(new Set())
  const [matchedAnswers, setMatchedAnswers] = useState<Set<string>>(new Set())
  const [wrongPair, setWrongPair] = useState<{ q: string; a: string } | null>(null)
  const [wrongAnswer, setWrongAnswer] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [completed, setCompleted] = useState(false)
  const calledFinish = useRef(false)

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

  const totalItems = questions.length
  const progressPercent = (matchedPairs.size / totalItems) * 100

  const handleQuestionTap = useCallback((questionId: string) => {
    if (matchedPairs.has(questionId)) return
    setSelectedQuestion(questionId === selectedQuestion ? null : questionId)
    playSelect()
  }, [matchedPairs, selectedQuestion])

  const handleAnswerTap = useCallback((answerText: string) => {
    if (!selectedQuestion) return

    const question = questions.find((q) => q.id === selectedQuestion)
    if (!question) return

    setAttempts((a) => a + 1)

    if (question.correctAnswer === answerText) {
      // Correct match
      playMatch()
      setMatchedPairs((prev) => new Set([...prev, selectedQuestion]))
      setMatchedAnswers((prev) => new Set([...prev, answerText]))
      setSelectedQuestion(null)
    } else {
      // Wrong match
      playMismatch()
      setWrongPair({ q: question.question, a: answerText })
      setWrongAnswer(answerText)
      setTimeout(() => {
        setWrongPair(null)
        setWrongAnswer(null)
      }, 800)
      setSelectedQuestion(null)
    }
  }, [selectedQuestion, questions, matchedPairs])

  // Game complete
  useEffect(() => {
    if (matchedPairs.size === totalItems && totalItems > 0 && !completed && !calledFinish.current) {
      calledFinish.current = true
      setCompleted(true)
      const score = Math.max(0, Math.round(100 * (totalItems / Math.max(attempts, 1))))
      setTimeout(() => onFinish(score, matchedPairs.size), 1000)
    }
  }, [matchedPairs, totalItems, attempts, completed, onFinish])

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Stats */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-md">
          <span className="text-lg">✅</span>
          <span className="font-bold">{matchedPairs.size}/{totalItems}</span>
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
      <p className="text-center text-sm text-muted-foreground mb-4">
        👆 Tape une question à gauche, puis sa réponse à droite
      </p>

      {/* Two columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Questions column */}
        <div>
          <h3 className="text-sm font-bold text-muted-foreground mb-2 text-center">📌 Questions</h3>
          <div className="space-y-2">
            {shuffledQuestions.map((q, i) => {
              const isMatched = matchedPairs.has(q.id)
              const isSelected = selectedQuestion === q.id

              return (
                <motion.button
                  key={q.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{
                    x: 0,
                    opacity: isMatched ? 0.3 : 1,
                    scale: isSelected ? 1.05 : 1,
                  }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleQuestionTap(q.id)}
                  disabled={isMatched}
                  className={`w-full p-4 rounded-xl text-left font-bold text-sm shadow-md transition-all border-2 ${
                    isSelected
                      ? 'border-white text-white'
                      : isMatched
                      ? 'border-lime/30 bg-lime/5 line-through'
                      : 'border-white/80 bg-white hover:shadow-lg'
                  }`}
                  style={isSelected ? { backgroundColor: color, borderColor: color } : {}}
                >
                  {isMatched ? '✅ ' : ''}{q.question}
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Answers column */}
        <div>
          <h3 className="text-sm font-bold text-muted-foreground mb-2 text-center">🎯 Réponses</h3>
          <div className="space-y-2">
            {shuffledAnswers.map((answerText, i) => {
              const isAnswerMatched = matchedAnswers.has(answerText)
              const isWrong = wrongAnswer === answerText

              return (
                <motion.button
                  key={`ans-${i}`}
                  initial={{ x: 20, opacity: 0 }}
                  animate={{
                    x: 0,
                    opacity: isAnswerMatched ? 0.3 : 1,
                    backgroundColor: isWrong ? '#FF6B6B' : undefined,
                  }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleAnswerTap(answerText)}
                  disabled={isAnswerMatched || !selectedQuestion}
                  className={`w-full p-4 rounded-xl text-left text-sm shadow-md transition-all border-2 ${
                    isAnswerMatched
                      ? 'border-lime/30 bg-lime/5 line-through'
                      : isWrong
                      ? 'border-white text-white'
                      : selectedQuestion
                      ? 'border-white/80 bg-white hover:shadow-lg hover:border-sky cursor-pointer'
                      : 'border-white/40 bg-gray-50'
                  }`}
                >
                  {isAnswerMatched ? '✅ ' : ''}{answerText}
                </motion.button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Wrong pair feedback */}
      <AnimatePresence>
        {wrongPair && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 p-3 rounded-xl bg-coral/10 border border-coral/30 text-center text-sm"
          >
            <span className="font-bold">❌</span> Essayez encore !
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion */}
      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-center mt-6"
          >
            <span className="text-5xl block mb-2">🎊</span>
            <p className="text-xl font-black" style={{ color }}>Tout est correct !</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
