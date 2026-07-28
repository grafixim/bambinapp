'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { getActivity, saveProgress } from '@/lib/client-db'
import type { QuestionData, GameResult } from '@/types'
import { MemoryGame } from './games/MemoryGame'
import { DragDropGame } from './games/DragDropGame'
import { MatchingGame } from './games/MatchingGame'
import { HintButton, HintCard } from './games/HintButton'
import { ScrambleGame } from './games/ScrambleGame'
import { GameTutorial } from './GameTutorial'
import { playCorrect, playWrong, playWin, playClick, playLevelUp, initAudio } from '@/lib/sounds'
import { useTTS } from '@/lib/useTTS'

export function GamePlayPage() {
  const currentActivity = useAppStore((s) => s.currentActivity)
  const currentChild = useAppStore((s) => s.currentChild)
  const currentWorld = useAppStore((s) => s.currentWorld)
  const setShowConfetti = useAppStore((s) => s.setShowConfetti)
  const setCurrentActivity = useAppStore((s) => s.setCurrentActivity)
  const navigate = useAppStore((s) => s.navigate)
  const setToastMessage = useAppStore((s) => s.setToastMessage)
  const setIsLoading = useAppStore((s) => s.setIsLoading)
  const addXPPopup = useAppStore((s) => s.addXPPopup)

  const [questions, setQuestions] = useState<QuestionData[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [loading, setLoading] = useState(true)
  const [gameFinished, setGameFinished] = useState(false)
  const [lastResult, setLastResult] = useState<GameResult | null>(null)
  const [totalMoves, setTotalMoves] = useState(0)
  const [showTutorial, setShowTutorial] = useState(false)
  const [hintedQuestions, setHintedQuestions] = useState<number[]>([])

  // Init audio context on mount
  useEffect(() => { initAudio() }, [])

  // Check if tutorial has been seen for this game type
  useEffect(() => {
    if (!currentActivity || loading) return
    const seen = JSON.parse(localStorage.getItem('kidtech-tutorials-seen') || '{}')
    if (!seen[currentActivity.type]) {
      setShowTutorial(true)
    }
  }, [currentActivity, loading])

  const handleDismissTutorial = useCallback(() => {
    setShowTutorial(false)
    if (currentActivity) {
      const seen = JSON.parse(localStorage.getItem('kidtech-tutorials-seen') || '{}')
      seen[currentActivity.type] = true
      localStorage.setItem('kidtech-tutorials-seen', JSON.stringify(seen))
    }
  }, [currentActivity])

  // Load questions from client-db
  useEffect(() => {
    if (!currentActivity) return
    const loadQuestions = () => {
      setLoading(true)
      try {
        const data = getActivity(currentActivity.id)
        if (data) {
          const qs: QuestionData[] = data.questions
          setQuestions([...qs].sort(() => Math.random() - 0.5))
        }
      } catch (e) {
        console.error('Failed to load questions:', e)
      } finally {
        setLoading(false)
      }
    }
    loadQuestions()
  }, [currentActivity])

  // Generic finish handler for all game types
  const handleGameFinish = useCallback((score: number, matched: number) => {
    if (!currentChild || !currentActivity || gameFinished) return

    setCorrectCount(matched)
    const starsEarned = score >= 90 ? 3 : score >= 70 ? 2 : score >= 50 ? 1 : 0
    const xpGained = Math.round(currentActivity.xpReward * (score / 100))
    const coinsGained = Math.round(currentActivity.coinsReward * (score / 100))

    const result: GameResult = {
      activityId: currentActivity.id,
      score,
      starsEarned,
      xpGained: Math.max(xpGained, starsEarned > 0 ? currentActivity.xpReward / 3 : 0),
      coinsGained: Math.max(coinsGained, starsEarned > 0 ? currentActivity.coinsReward / 3 : 0),
      completed: score >= 60,
    }

    setLastResult(result)
    setGameFinished(true)

    // Show XP popups
    addXPPopup(result.xpGained, 'xp')
    addXPPopup(result.coinsGained, 'coins')
    if (result.starsEarned > 0) addXPPopup(result.starsEarned, 'stars')

    if (starsEarned >= 2) {
      setShowConfetti(true)
      playWin()
      if (starsEarned === 3) playLevelUp()
    } else if (score >= 60) {
      playCorrect()
    } else {
      playWrong()
    }

    // Save progress to client-db
    try {
      setIsLoading(true)
      saveProgress(currentChild.id, currentActivity.id, {
        score,
        starsEarned,
        xpGained,
        coinsGained,
      })
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }, [currentChild, currentActivity, gameFinished, setShowConfetti, setIsLoading])

  // Quiz-specific handlers
  const handleAnswer = useCallback((answer: string) => {
    if (selectedAnswer || !questions[currentIndex]) return
    setSelectedAnswer(answer)
    setShowExplanation(true)

    const isCorrect = answer === questions[currentIndex].correctAnswer
    if (isCorrect) {
      setCorrectCount((c) => c + 1)
      setStreak((s) => s + 1)
    } else {
      setStreak(0)
    }
  }, [selectedAnswer, questions, currentIndex])

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    } else {
      // Quiz finished - calculate score
      const finalScore = correctCount > 0 ? Math.round((correctCount / questions.length) * 100) : 0
      handleGameFinish(finalScore, correctCount)
    }
  }, [currentIndex, questions.length, correctCount, handleGameFinish])

  if (!currentActivity || !currentWorld) {
    navigate('world-map')
    return null
  }

  const color = currentWorld.color
  const gameType = currentActivity.type
  const isQuiz = gameType === 'quiz'
  const progressPercent = isQuiz && questions.length > 0
    ? ((currentIndex + (selectedAnswer ? 1 : 0)) / questions.length) * 100
    : 0

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: `linear-gradient(180deg, ${color}08, white 30%)` }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-6xl mb-4">
          {currentActivity.emoji}
        </motion.div>
        <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-muted-foreground font-medium">
          Chargement...
        </motion.p>
      </div>
    )
  }

  if (gameFinished && lastResult) {
    return (
      <GameResultView
        result={lastResult}
        activityName={currentActivity.name}
        activityEmoji={currentActivity.emoji}
        totalQuestions={isQuiz ? questions.length : questions.length}
        correctCount={correctCount}
        color={color}
        streak={streak}
        onReplay={() => {
          setGameFinished(false)
          setLastResult(null)
          setCurrentIndex(0)
          setCorrectCount(0)
          setStreak(0)
          setSelectedAnswer(null)
          setShowExplanation(false)
          setTotalMoves(0)
          setHintedQuestions([])
          // Re-shuffle by re-loading from client-db
          const data = getActivity(currentActivity.id)
          if (data) {
            setQuestions([...data.questions].sort(() => Math.random() - 0.5))
          }
        }}
        onBack={() => { setCurrentActivity(null); navigate('world-detail') }}
        onNextWorld={() => { setCurrentActivity(null); navigate('world-map') }}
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

  return (
    <div className="page-enter min-h-screen flex flex-col" style={{ background: `linear-gradient(180deg, ${color}08, white 30%)` }}>
      {/* Game Tutorial Modal */}
      <AnimatePresence>
        {showTutorial && currentActivity && !loading && (
          <GameTutorial
            gameType={currentActivity.type}
            onStart={handleDismissTutorial}
            onSkip={handleDismissTutorial}
            color={color}
            activityName={currentActivity.name}
            emoji={currentActivity.emoji}
          />
        )}
      </AnimatePresence>

      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-2">
          <div className="flex items-center justify-between mb-1">
            <button
              onClick={() => { setCurrentActivity(null); navigate('world-detail') }}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              ← Retour
            </button>
            <span className="text-sm font-bold flex items-center gap-1.5" style={{ color }}>
              <span>{currentActivity.emoji}</span>
              <span className="hidden sm:inline">{currentActivity.name}</span>
              <span className="sm:hidden">{currentActivity.name.slice(0, 20)}…</span>
            </span>
            <div className="flex items-center gap-2">
              {/* Animated timer icon */}
              <span className="ticking-timer text-lg" title="Temps">⏱️</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full uppercase" style={{ backgroundColor: `${color}20`, color }}>
                {gameType}
              </span>
            </div>
          </div>
          {/* Enhanced progress bar with gradient and glow */}
          {isQuiz && (
            <div className="flex items-center gap-3">
              <div className="flex-1 h-3 rounded-full bg-black/5 progress-bar-gradient overflow-hidden">
                <motion.div
                  className="h-full rounded-full shimmer-progress"
                  style={{ 
                    background: `linear-gradient(90deg, ${color}, ${color}cc, ${color})`,
                    width: `${progressPercent}%`,
                  }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <span className="text-xs font-bold shrink-0" style={{ color }}>
                {currentIndex + (selectedAnswer ? 1 : 0)}/{questions.length}
              </span>
            </div>
          )}

          {/* Hint badge counter */}
          {isQuiz && questions.filter((q) => q.hint).length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-1"
            >
              <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: `${color}15`, color }}>
                💡 {questions.filter((q) => q.hint && !hintedQuestions.includes(questions.indexOf(q))).length} indices disponibles
              </span>
            </motion.div>
          )}

          {/* Streak indicator */}
          {isQuiz && streak > 1 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1"
            >
              <div className="streak-fire">
                <span className="text-sm">🔥</span>
                <span className="text-xs font-bold text-coral">{streak} suite !</span>
                <span className="text-sm">✨</span>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Game area */}
      <div className="flex-1 flex items-center justify-center px-4 py-6 game-area-landscape">
        {isQuiz && (
          <QuizEngine
            questions={questions}
            currentIndex={currentIndex}
            selectedAnswer={selectedAnswer}
            showExplanation={showExplanation}
            color={color}
            currentQuestion={questions[currentIndex]}
            isCorrect={selectedAnswer === questions[currentIndex]?.correctAnswer}
            streak={streak}
            hintedQuestions={hintedQuestions}
            onAnswer={handleAnswer}
            onNext={handleNext}
            onHintReveal={(qIndex) => setHintedQuestions((prev) => [...prev, qIndex])}
          />
        )}
        {gameType === 'memory' && (
          <MemoryGame
            questions={questions}
            color={color}
            emoji={currentActivity.emoji}
            activityName={currentActivity.name}
            onFinish={handleGameFinish}
          />
        )}
        {gameType === 'dragdrop' && (
          <DragDropGame
            questions={questions}
            color={color}
            emoji={currentActivity.emoji}
            activityName={currentActivity.name}
            onFinish={handleGameFinish}
          />
        )}
        {gameType === 'matching' && (
          <MatchingGame
            questions={questions}
            color={color}
            emoji={currentActivity.emoji}
            activityName={currentActivity.name}
            onFinish={handleGameFinish}
          />
        )}
        {gameType === 'puzzle' && (
          <MatchingGame
            questions={questions}
            color={color}
            emoji={currentActivity.emoji}
            activityName={currentActivity.name}
            onFinish={handleGameFinish}
          />
        )}
        {gameType === 'scramble' && (
          <ScrambleGame
            questions={questions}
            color={color}
            emoji={currentActivity.emoji}
            activityName={currentActivity.name}
            onFinish={handleGameFinish}
          />
        )}
      </div>
    </div>
  )
}

// ============ Quiz Engine (inline) ============

function QuizEngine({
  questions, currentIndex, selectedAnswer, showExplanation, color,
  currentQuestion, isCorrect, streak, hintedQuestions, onAnswer, onNext, onHintReveal
}: {
  questions: QuestionData[]
  currentIndex: number
  selectedAnswer: string | null
  showExplanation: boolean
  color: string
  currentQuestion: QuestionData
  isCorrect: boolean
  streak: number
  hintedQuestions: number[]
  onAnswer: (answer: string) => void
  onNext: () => void
  onHintReveal: (qIndex: number) => void
}) {
  const voiceEnabled = useAppStore((s) => s.voiceEnabled)
  const { speak, stop, isSpeaking } = useTTS({ rate: 0.8, pitch: 1.1, lang: 'fr-FR' })

  // Auto-read question when it changes
  useEffect(() => {
    if (!voiceEnabled || !currentQuestion) return
    // Build text: question + options
    const optionLabels = currentQuestion.options.map((opt, i) =>
      `${String.fromCharCode(65 + i)} : ${opt}`
    ).join('. ')
    const fullText = `${currentQuestion.question}. ${optionLabels}`
    // Small delay so the animation finishes first
    const timer = setTimeout(() => speak(fullText), 400)
    return () => {
      clearTimeout(timer)
      stop()
    }
  }, [currentIndex])

  // Speak explanation after answer
  useEffect(() => {
    if (!voiceEnabled || !showExplanation || !currentQuestion.explanation) return
    const prefix = isCorrect ? 'Bravo ! ' : 'Pas tout à fait. '
    speak(prefix + currentQuestion.explanation)
  }, [showExplanation, isCorrect, voiceEnabled, currentQuestion, speak])
  // Determine answer card class based on state
  const getAnswerCardClass = (option: string, optionIndex: number) => {
    let base = 'answer-card rounded-xl p-4 text-left transition-all duration-200 font-medium shadow-md hover:shadow-lg bg-white border-2 border-transparent'

    if (selectedAnswer) {
      if (option === currentQuestion.correctAnswer) {
        base += ' answer-card-correct'
      } else if (option === selectedAnswer && !isCorrect) {
        base += ' answer-card-wrong shake'
      } else {
        base += ' opacity-50 border-2 border-border/30'
      }
    } else {
      // Add left border color coding for unselected options
      const answerColors = ['#FF6B6B', '#4D96FF', '#6BCB77', '#FF9A3C']
      base += ` border-l-4`
      base += ` hover:border-l-[${answerColors[optionIndex]}]`
    }

    return base
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentIndex}
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -50, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-2xl quiz-landscape-layout"
      >
        {/* Question */}
        <div className="quiz-landscape-question bg-white rounded-2xl p-6 sm:p-8 shadow-xl mb-6 text-center relative overflow-hidden">
          {/* Decorative corner accent */}
          <div className="absolute top-0 right-0 w-20 h-20 rounded-bl-full opacity-10" style={{ background: color }} />
          <div className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-3 magic-sparkle" style={{ backgroundColor: `${color}15`, color }}>
            Question {currentIndex + 1} sur {questions.length}
          </div>
          <div className="flex items-start justify-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black leading-relaxed">
              {currentQuestion.question}
            </h2>
            {/* Speaker button to re-read question */}
            {voiceEnabled && (
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={() => {
                  stop()
                  const optionLabels = currentQuestion.options.map((opt, i) =>
                    `${String.fromCharCode(65 + i)} : ${opt}`
                  ).join('. ')
                  speak(`${currentQuestion.question}. ${optionLabels}`)
                }}
                className="shrink-0 mt-1 w-9 h-9 rounded-full flex items-center justify-center text-lg transition-all hover:scale-110 active:scale-90 shadow-md border border-border/50"
                style={{ backgroundColor: isSpeaking ? `${color}20` : `${color}10` }}
                aria-label={isSpeaking ? 'Arrêter la lecture' : 'Écouter la question'}
                title={isSpeaking ? 'Arrêter' : 'Écouter la question'}
              >
                {isSpeaking ? (
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  >
                    🔊
                  </motion.span>
                ) : (
                  <span>🗣️</span>
                )}
              </motion.button>
            )}
          </div>
          {currentQuestion.imageHint && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="mt-4 text-5xl celebrate"
            >
              {currentQuestion.imageHint}
            </motion.div>
          )}
        </div>

        {/* Hint system */}
        {currentQuestion.hint && (
          <div>
            {hintedQuestions.includes(currentIndex) ? (
              <HintCard hint={currentQuestion.hint} color={color} />
            ) : (
              <HintButton
                hint={currentQuestion.hint}
                cost={hintedQuestions.length === 0 ? 3 : 5}
                revealed={false}
                onReveal={() => onHintReveal(currentIndex)}
                disabled={!!selectedAnswer}
                color={color}
              />
            )}
          </div>
        )}

        {/* Options with left border color coding */}
        <div className="quiz-landscape-options grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-3">
          {currentQuestion.options.map((option, i) => {
            const answerColors = ['#FF6B6B', '#4D96FF', '#6BCB77', '#FF9A3C']
            const isSelectedCorrect = selectedAnswer && option === currentQuestion.correctAnswer
            const isSelectedWrong = selectedAnswer && option === selectedAnswer && !isCorrect

            return (
              <motion.button
                key={i}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.08 }}
                whileTap={!selectedAnswer ? { scale: 0.97 } : {}}
                onClick={() => onAnswer(option)}
                disabled={!!selectedAnswer}
                className={`rounded-xl p-4 text-left transition-all duration-200 font-medium ${
                  selectedAnswer && isSelectedCorrect ? 'celebrate ' : ''
                }${
                  selectedAnswer && isSelectedWrong ? 'shake ' : ''
                }${
                  !selectedAnswer ? 'squish ' : ''
                }${
                  isSelectedCorrect 
                    ? 'border-2 border-lime bg-lime/10 shadow-lg answer-card-correct' 
                    : isSelectedWrong 
                    ? 'border-2 border-coral bg-coral/10 answer-card-wrong' 
                    : selectedAnswer 
                    ? 'opacity-50 border-2 border-border/30' 
                    : 'bg-white shadow-md hover:shadow-lg hover:scale-[1.02]'
                }`}
                style={!selectedAnswer ? { borderLeft: `4px solid ${answerColors[i]}` } as React.CSSProperties : undefined}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 transition-colors"
                    style={{
                      backgroundColor: selectedAnswer
                        ? option === currentQuestion.correctAnswer ? '#6BCB77' : option === selectedAnswer ? '#FF6B6B' : '#e0e0e0'
                        : `${answerColors[i]}20`,
                      color: selectedAnswer
                        ? (option === currentQuestion.correctAnswer || option === selectedAnswer) ? 'white' : '#999'
                        : answerColors[i],
                    }}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1 text-sm sm:text-base">{option}</span>
                  {selectedAnswer && option === currentQuestion.correctAnswer && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-xl">✅</motion.span>
                  )}
                  {selectedAnswer && option === selectedAnswer && !isCorrect && option !== currentQuestion.correctAnswer && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-xl">❌</motion.span>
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
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-4 bg-white rounded-xl p-4 shadow-md border border-border/50"
            >
              <p className="text-sm">
                <span className="font-bold">💡 {isCorrect ? 'Bravo !' : 'Pas tout à fait...'}</span>
                <br />
                <span className="text-muted-foreground">{currentQuestion.explanation}</span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Next button */}
        <AnimatePresence>
          {selectedAnswer && (
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-6 text-center">
              <button
                onClick={onNext}
                className="px-8 py-3 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 gradient-shift squish"
                style={{ backgroundColor: color }}
              >
                {currentIndex < questions.length - 1 ? 'Question suivante →' : 'Voir les résultats 🏆'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  )
}

// ============ Game Result View ============

function GameResultView({
  result, activityName, activityEmoji, totalQuestions, correctCount, color,
  streak, onReplay, onBack, onNextWorld,
}: {
  result: GameResult
  activityName: string
  activityEmoji: string
  totalQuestions: number
  correctCount: number
  color: string
  streak: number
  onReplay: () => void
  onBack: () => void
  onNextWorld: () => void
}) {
  const titles = ['💪 Continue !', '👍 Pas mal !', '🎉 Super !', '🏆 Parfait !']
  const messages = [
    "Ne te décourage pas ! L'entraînement fait la différence !",
    "Bien joué ! Essaie encore pour avoir plus d'étoiles !",
    "Excellent travail ! Tu peux encore mieux faire !",
    "Tu es un vrai champion ! Toutes les réponses sont correctes !",
  ]

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8" style={{ background: `linear-gradient(180deg, ${color}10, white 40%)` }}>
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="max-w-md w-full"
      >
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl text-center border border-border/50 relative overflow-hidden">
          {/* Decorative gradient corner */}
          <div className="absolute top-0 right-0 w-32 h-32 rounded-bl-full opacity-10" style={{ background: color }} />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-tr-full opacity-5" style={{ background: color }} />

          {/* Trophy */}
          <motion.div
            initial={{ y: -20, scale: 0 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
            className="mb-4 relative"
          >
            {result.starsEarned >= 2 && <div className="celebrate" style={{ position: 'relative' }}><span className="text-7xl block">{result.starsEarned >= 2 ? '🏆' : result.starsEarned === 1 ? '⭐' : '💪'}</span></div>}
            {result.starsEarned < 2 && <span className="text-7xl block">{result.starsEarned >= 2 ? '🏆' : result.starsEarned === 1 ? '⭐' : '💪'}</span>}
          </motion.div>

          <h1 className="text-3xl font-black mb-2" style={{ color }}>{titles[result.starsEarned]}</h1>
          <p className="text-muted-foreground mb-4 text-sm">{messages[result.starsEarned]}</p>

          {/* Streak display */}
          {streak > 2 && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-coral/10 border border-coral/20 streak-fire"
            >
              <span>🔥</span>
              <span className="font-bold text-sm text-coral">{streak} réponses correctes d&apos;affilée !</span>
              <span>✨</span>
            </motion.div>
          )}

          {/* Stars */}
          <div className="flex justify-center gap-3 mb-6">
            {[1, 2, 3].map((s) => (
              <motion.span
                key={s}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.4 + s * 0.2, type: 'spring', stiffness: 300 }}
                className={`text-4xl ${s <= result.starsEarned ? 'star-filled star-twinkle' : 'star-empty'}`}
              >
                ★
              </motion.span>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="slide-up-fade bg-lime/10 rounded-xl p-3 stat-card-colored" style={{ animationDelay: '0.5s' }}>
              <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl bg-lime" />
              <div className="text-xl sm:text-2xl font-black text-gradient-animate">{correctCount}/{totalQuestions}</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground">Correct</div>
            </div>
            <div className="slide-up-fade bg-sun/10 rounded-xl p-3 stat-card-colored" style={{ animationDelay: '0.65s' }}>
              <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl bg-sun" />
              <div className="text-xl sm:text-2xl font-black text-gradient-animate">+{result.xpGained}</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground">XP</div>
            </div>
            <div className="slide-up-fade bg-orange/10 rounded-xl p-3 stat-card-colored" style={{ animationDelay: '0.8s' }}>
              <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl bg-orange" />
              <div className="text-xl sm:text-2xl font-black text-gradient-animate">+{result.coinsGained}</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground">Pièces</div>
            </div>
          </div>

          {/* Activity info */}
          <div className="text-sm text-muted-foreground mb-6">
            {activityEmoji} <span className="font-bold">{activityName}</span> — {result.score}%
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5">
            <button onClick={onReplay} className="w-full py-3 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] active:scale-95 squish" style={{ backgroundColor: color }}>
              🔄 Rejouer
            </button>
            <button onClick={onBack} className="w-full py-3 rounded-xl font-bold bg-muted hover:bg-muted/80 transition-all">
              ← Autres activités
            </button>
            <button onClick={onNextWorld} className="w-full py-3 rounded-xl font-bold text-muted-foreground hover:text-foreground transition-all">
              🗺️ Carte des mondes
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
