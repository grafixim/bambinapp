'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import type { QuestionData, GameResult } from '@/types'

export function GamePlayPage() {
  const currentActivity = useAppStore((s) => s.currentActivity)
  const currentChild = useAppStore((s) => s.currentChild)
  const currentWorld = useAppStore((s) => s.currentWorld)
  const setShowConfetti = useAppStore((s) => s.setShowConfetti)
  const setCurrentActivity = useAppStore((s) => s.setCurrentActivity)
  const navigate = useAppStore((s) => s.navigate)
  const setToastMessage = useAppStore((s) => s.setToastMessage)
  const setIsLoading = useAppStore((s) => s.setIsLoading)
  const isLoading = useAppStore((s) => s.isLoading)

  const [questions, setQuestions] = useState<QuestionData[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [loading, setLoading] = useState(true)
  const [gameFinished, setGameFinished] = useState(false)
  const [lastResult, setLastResult] = useState<GameResult | null>(null)

  // Fetch questions
  useEffect(() => {
    if (!currentActivity) return
    const fetchQuestions = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/activities/${currentActivity.id}`)
        if (res.ok) {
          const data = await res.json()
          const qs: QuestionData[] = (data.questions || []).map((q: any) => ({
            ...q,
            options: JSON.parse(q.options),
          }))
          setQuestions(qs)
        }
      } catch (e) {
        console.error('Failed to fetch questions:', e)
        setToastMessage('Erreur de chargement')
      } finally {
        setLoading(false)
      }
    }
    fetchQuestions()
  }, [currentActivity, setToastMessage])

  const handleAnswer = useCallback((answer: string) => {
    if (selectedAnswer || !questions[currentIndex]) return
    setSelectedAnswer(answer)
    setShowExplanation(true)

    const isCorrect = answer === questions[currentIndex].correctAnswer
    if (isCorrect) {
      setCorrectCount((c) => c + 1)
      setScore((s) => s + Math.round(100 / questions.length))
    }
  }, [selectedAnswer, questions, currentIndex])

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    } else {
      // Game finished
      finishGame()
    }
  }, [currentIndex, questions.length])

  const finishGame = async () => {
    if (!currentChild || !currentActivity) return

    const finalScore = correctCount > 0 ? Math.round((correctCount / questions.length) * 100) : 0
    const starsEarned = finalScore >= 90 ? 3 : finalScore >= 70 ? 2 : finalScore >= 50 ? 1 : 0
    const xpGained = Math.round(currentActivity.xpReward * (finalScore / 100))
    const coinsGained = Math.round(currentActivity.coinsReward * (finalScore / 100))

    const result: GameResult = {
      activityId: currentActivity.id,
      score: finalScore,
      starsEarned,
      xpGained,
      coinsGained,
      completed: finalScore >= 60,
    }

    setLastResult(result)
    setGameFinished(true)

    if (starsEarned >= 2) setShowConfetti(true)

    // Save progress to backend
    try {
      setIsLoading(true)
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childId: currentChild.id,
          activityId: currentActivity.id,
          score: finalScore,
          starsEarned,
        }),
      })
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  if (!currentActivity || !currentWorld) {
    navigate('world-map')
    return null
  }

  const currentQuestion = questions[currentIndex]
  const color = currentWorld.color
  const progressPercent = questions.length > 0 ? ((currentIndex + (selectedAnswer ? 1 : 0)) / questions.length) * 100 : 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-6xl">
          {currentActivity.emoji}
        </motion.div>
      </div>
    )
  }

  if (gameFinished && lastResult) {
    return (
      <GameResultView
        result={lastResult}
        activityName={currentActivity.name}
        activityEmoji={currentActivity.emoji}
        totalQuestions={questions.length}
        correctCount={correctCount}
        color={color}
        onReplay={() => {
          setGameFinished(false)
          setLastResult(null)
          setCurrentIndex(0)
          setScore(0)
          setCorrectCount(0)
          setSelectedAnswer(null)
          setShowExplanation(false)
        }}
        onBack={() => {
          setCurrentActivity(null)
          navigate('world-detail')
        }}
        onNextWorld={() => {
          setCurrentActivity(null)
          navigate('world-map')
        }}
      />
    )
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="text-6xl block mb-4">🚧</span>
          <p className="text-muted-foreground">Aucune question disponible</p>
          <button onClick={() => navigate('world-detail')} className="mt-4 text-coral font-bold">← Retour</button>
        </div>
      </div>
    )
  }

  const isCorrect = selectedAnswer === currentQuestion?.correctAnswer

  return (
    <div className="min-h-screen flex flex-col" style={{ background: `linear-gradient(180deg, ${color}08, white 30%)` }}>
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-2">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => { setCurrentActivity(null); navigate('world-detail') }}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              ✕ Quitter
            </button>
            <span className="text-sm font-bold" style={{ color }}>
              {currentActivity.emoji} {currentActivity.name}
            </span>
            <span className="text-sm font-bold">
              {currentIndex + 1}/{questions.length}
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full h-2 rounded-full bg-black/5">
            <motion.div
              className="h-full rounded-full progress-fill"
              style={{ backgroundColor: color }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      {/* Question area */}
      <div className="flex-1 flex items-center justify-center px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-2xl"
          >
            {/* Question */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xl mb-6 text-center">
              <div className="text-sm font-bold text-muted-foreground mb-2">
                Question {currentIndex + 1}
              </div>
              <h2 className="text-xl sm:text-2xl font-black leading-relaxed">
                {currentQuestion.question}
              </h2>
              {currentQuestion.imageHint && (
                <div className="mt-4 text-5xl">{currentQuestion.imageHint}</div>
              )}
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((option, i) => {
                let btnClass = 'bg-white border-2 border-border/50 shadow-md hover:shadow-lg'
                if (selectedAnswer) {
                  if (option === currentQuestion.correctAnswer) {
                    btnClass = 'border-2 border-lime bg-lime/10 shadow-lg'
                  } else if (option === selectedAnswer && !isCorrect) {
                    btnClass = 'border-2 border-coral bg-coral/10'
                  } else {
                    btnClass = 'opacity-50 border-2 border-border/30'
                  }
                }

                return (
                  <motion.button
                    key={i}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.08 }}
                    whileHover={!selectedAnswer ? { scale: 1.02 } : {}}
                    whileTap={!selectedAnswer ? { scale: 0.98 } : {}}
                    onClick={() => handleAnswer(option)}
                    disabled={!!selectedAnswer}
                    className={`rounded-xl p-4 text-left transition-all duration-200 font-medium ${btnClass}`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
                        style={{
                          backgroundColor: selectedAnswer
                            ? option === currentQuestion.correctAnswer ? '#6BCB77' : option === selectedAnswer ? '#FF6B6B' : '#e0e0e0'
                            : `${color}20`,
                          color: selectedAnswer
                            ? option === currentQuestion.correctAnswer || option === selectedAnswer ? 'white' : '#999'
                            : color,
                        }}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1">{option}</span>
                      {selectedAnswer && option === currentQuestion.correctAnswer && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="text-xl"
                        >
                          ✅
                        </motion.span>
                      )}
                      {selectedAnswer && option === selectedAnswer && !isCorrect && option !== currentQuestion.correctAnswer && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="text-xl"
                        >
                          ❌
                        </motion.span>
                      )}
                    </div>
                  </motion.button>
                )
              })}
            </div>

            {/* Explanation */}
            <AnimatePresence>
              {showExplanation && currentQuestion.explanation && (
                <motion.div
                  initial={{ y: 20, opacity: 0, height: 0 }}
                  animate={{ y: 0, opacity: 1, height: 'auto' }}
                  exit={{ y: -10, opacity: 0, height: 0 }}
                  className="mt-4 bg-white rounded-xl p-4 shadow-md border border-border/50"
                >
                  <p className="text-sm">
                    <span className="font-bold">💡 {isCorrect ? 'Bravo !' : 'Pas tout à fait...'}</span>
                    <br />
                    {currentQuestion.explanation}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Next button */}
            <AnimatePresence>
              {selectedAnswer && (
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="mt-6 text-center"
                >
                  <button
                    onClick={handleNext}
                    className="px-8 py-3 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
                    style={{ backgroundColor: color }}
                  >
                    {currentIndex < questions.length - 1 ? 'Question suivante →' : 'Voir les résultats 🏆'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

// ============ Game Result Sub-component ============

function GameResultView({
  result,
  activityName,
  activityEmoji,
  totalQuestions,
  correctCount,
  color,
  onReplay,
  onBack,
  onNextWorld,
}: {
  result: GameResult
  activityName: string
  activityEmoji: string
  totalQuestions: number
  correctCount: number
  color: string
  onReplay: () => void
  onBack: () => void
  onNextWorld: () => void
}) {
  const getTitle = () => {
    if (result.starsEarned === 3) return '🏆 Parfait !'
    if (result.starsEarned === 2) return '🎉 Super !'
    if (result.starsEarned === 1) return '👍 Pas mal !'
    return '💪 Continue !'
  }

  const getMessage = () => {
    if (result.starsEarned === 3) return 'Tu es un vrai champion ! Toutes les réponses sont correctes !'
    if (result.starsEarned === 2) return 'Excellent travail ! Tu peux encore mieux faire !'
    if (result.starsEarned === 1) return 'Bien joué ! Essaie encore pour avoir plus d\'étoiles !'
    return 'Ne te décourage pas ! L\'entraînement fait la différence !'
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8" style={{ background: `linear-gradient(180deg, ${color}10, white 40%)` }}>
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="max-w-md w-full"
      >
        <div className="bg-white rounded-3xl p-8 shadow-2xl text-center border border-border/50">
          {/* Trophy / Result */}
          <motion.div
            initial={{ y: -20, scale: 0 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
            className="mb-4"
          >
            <span className="text-7xl block mb-2">{result.starsEarned >= 2 ? '🏆' : result.starsEarned === 1 ? '⭐' : '💪'}</span>
          </motion.div>

          <h1 className="text-3xl font-black mb-2" style={{ color }}>
            {getTitle()}
          </h1>
          <p className="text-muted-foreground mb-6">{getMessage()}</p>

          {/* Stars */}
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3].map((s) => (
              <motion.span
                key={s}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.4 + s * 0.2, type: 'spring', stiffness: 300 }}
                className={`text-4xl ${s <= result.starsEarned ? 'star-filled' : 'star-empty'}`}
              >
                ★
              </motion.span>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-lime/10 rounded-xl p-3">
              <div className="text-2xl font-black text-lime">{correctCount}/{totalQuestions}</div>
              <div className="text-xs text-muted-foreground">Correct</div>
            </div>
            <div className="bg-sun/10 rounded-xl p-3">
              <div className="text-2xl font-black text-sun">+{result.xpGained}</div>
              <div className="text-xs text-muted-foreground">XP</div>
            </div>
            <div className="bg-orange/10 rounded-xl p-3">
              <div className="text-2xl font-black text-orange">+{result.coinsGained}</div>
              <div className="text-xs text-muted-foreground">Pièces</div>
            </div>
          </div>

          {/* Activity info */}
          <div className="text-sm text-muted-foreground mb-6">
            {activityEmoji} <span className="font-bold">{activityName}</span> — {result.score}%
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              onClick={onReplay}
              className="w-full py-3 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] active:scale-95"
              style={{ backgroundColor: color }}
            >
              🔄 Rejouer
            </button>
            <button
              onClick={onBack}
              className="w-full py-3 rounded-xl font-bold bg-muted hover:bg-muted/80 transition-all"
            >
              ← Autres activités
            </button>
            <button
              onClick={onNextWorld}
              className="w-full py-3 rounded-xl font-bold text-muted-foreground hover:text-foreground transition-all"
            >
              🗺️ Carte des mondes
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
