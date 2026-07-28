'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { useTTS } from '@/lib/useTTS'
import { getLessonsForWorld } from '@/lib/lesson-data'
import type { LessonData } from '@/types'

export function LessonPage() {
  const navigate = useAppStore((s) => s.navigate)
  const goBack = useAppStore((s) => s.goBack)
  const currentWorld = useAppStore((s) => s.currentWorld)
  const currentLesson = useAppStore((s) => s.currentLesson)
  const setCurrentLesson = useAppStore((s) => s.setCurrentLesson)
  const markLessonCompleted = useAppStore((s) => s.markLessonCompleted)
  const completedLessons = useAppStore((s) => s.completedLessons)
  const voiceEnabled = useAppStore((s) => s.voiceEnabled)
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [direction, setDirection] = useState(1) // 1 = forward, -1 = backward
  const [autoPlay, setAutoPlay] = useState(false)
  const [showImageModal, setShowImageModal] = useState(false)

  const { speak, stop, isSpeaking } = useTTS({
    rate: 0.75,
    pitch: 1.15,
    lang: 'fr-FR',
  })

  // Get all lessons for the current world
  const worldLessons = useMemo(() => {
    if (!currentWorld) return []
    return getLessonsForWorld(currentWorld.id)
  }, [currentWorld])

  // If no current lesson set, redirect
  useEffect(() => {
    if (!currentWorld) {
      navigate('world-map')
      return
    }
    if (!currentLesson) {
      // Default to first lesson
      if (worldLessons.length > 0) {
        setCurrentLesson(worldLessons[0])
      }
    }
  }, [currentWorld, currentLesson, worldLessons, navigate, setCurrentLesson])

  const slides = currentLesson?.slides || []
  const currentSlide = slides[currentSlideIndex]
  const isLastSlide = currentSlideIndex === slides.length - 1
  const isFirstSlide = currentSlideIndex === 0
  const totalSlides = slides.length

  // Auto-read slide content with TTS when slide changes
  useEffect(() => {
    if (!currentSlide || !voiceEnabled || !autoPlay) return
    const timeout = setTimeout(() => {
      const textToRead = `${currentSlide.title}. ${currentSlide.content}`
      if (currentSlide.funFact) {
        speak(textToRead + `. Le savais-tu ? ${currentSlide.funFact}`)
      } else {
        speak(textToRead)
      }
    }, 300)
    return () => clearTimeout(timeout)
  }, [currentSlide, currentSlideIndex, voiceEnabled, autoPlay, speak])

  const goNext = useCallback(() => {
    if (isLastSlide) return
    stop()
    setDirection(1)
    setCurrentSlideIndex((prev) => prev + 1)
  }, [isLastSlide, stop])

  const goPrev = useCallback(() => {
    if (isFirstSlide) return
    stop()
    setDirection(-1)
    setCurrentSlideIndex((prev) => prev - 1)
  }, [isFirstSlide, stop])

  const handleReadAloud = useCallback(() => {
    if (!currentSlide) return
    if (isSpeaking) {
      stop()
      return
    }
    const textToRead = `${currentSlide.title}. ${currentSlide.content}`
    if (currentSlide.funFact) {
      speak(textToRead + `. Le savais-tu ? ${currentSlide.funFact}`)
    } else {
      speak(textToRead)
    }
  }, [currentSlide, isSpeaking, speak, stop])

  const handleFinishLesson = useCallback(() => {
    stop()
    if (currentLesson) {
      markLessonCompleted(currentLesson.id)
    }
    // Go back to world detail
    setCurrentLesson(null)
    goBack()
  }, [currentLesson, markLessonCompleted, setCurrentLesson, goBack, stop])

  const handleSelectLesson = useCallback((lesson: LessonData) => {
    stop()
    setCurrentLesson(lesson)
    setCurrentSlideIndex(0)
    setDirection(1)
  }, [setCurrentLesson, stop])

  const handleBackToWorld = useCallback(() => {
    stop()
    setCurrentLesson(null)
    goBack()
  }, [setCurrentLesson, goBack, stop])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        if (!isLastSlide) goNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        if (!isFirstSlide) goPrev()
      } else if (e.key === 'Escape') {
        if (showImageModal) {
          setShowImageModal(false)
        } else {
          handleBackToWorld()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goNext, goPrev, isLastSlide, isFirstSlide, handleBackToWorld, showImageModal])

  if (!currentWorld || !currentLesson) {
    return null
  }

  const color = currentWorld.color
  const isLessonCompleted = completedLessons.includes(currentLesson.id)

  // Slide animation variants
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -300 : 300,
      opacity: 0,
      scale: 0.95,
    }),
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div
        className="border-b border-border sticky top-0 z-10 backdrop-blur-md"
        style={{ background: `linear-gradient(90deg, ${color}15, ${color}05)` }}
      >
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
            <button onClick={handleBackToWorld} className="hover:text-foreground transition-colors">
              🗺️ Carte des mondes
            </button>
            <span className="mx-1">›</span>
            <span style={{ color }} className="font-bold">{currentWorld.emoji} {currentWorld.name}</span>
            <span className="mx-1">›</span>
            <span className="font-bold">📚 Cours</span>
          </div>
          <div className="flex items-center justify-between">
            <button
              onClick={handleBackToWorld}
              className="text-sm font-bold hover:opacity-80 transition-opacity flex items-center gap-1"
              style={{ color }}
            >
              ← Retour
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2 py-1 rounded-full" style={{
                backgroundColor: `${color}15`,
                color,
              }}>
                📚 Leçon {worldLessons.findIndex(l => l.id === currentLesson.id) + 1} / {worldLessons.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Title Banner */}
      <div
        className="relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color}18, ${color}08, ${color}12)`,
        }}
      >
        <div className="max-w-4xl mx-auto px-4 py-4 sm:py-5">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="text-4xl sm:text-5xl"
            >
              {currentLesson.emoji}
            </motion.div>
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl font-black" style={{ color }}>
                {currentLesson.title}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">{currentLesson.description}</p>
            </div>
            {/* Auto-play toggle */}
            <button
              onClick={() => setAutoPlay(!autoPlay)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                autoPlay ? 'text-white' : 'text-muted-foreground bg-white/80 border border-border/50'
              }`}
              style={autoPlay ? { backgroundColor: color } : {}}
              title={autoPlay ? 'Arrêter la lecture automatique' : 'Lecture automatique'}
              aria-pressed={autoPlay}
              aria-label={autoPlay ? 'Arrêter la lecture automatique' : 'Activer la lecture automatique'}
            >
              {autoPlay ? '🔊 Auto' : '🔇 Auto'}
            </button>
          </div>

          {/* Lesson selector tabs */}
          {worldLessons.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
              {worldLessons.map((lesson, i) => (
                <button
                  key={lesson.id}
                  onClick={() => handleSelectLesson(lesson)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    lesson.id === currentLesson.id
                      ? 'text-white shadow-md'
                      : completedLessons.includes(lesson.id)
                        ? 'bg-lime-100 text-lime-700 border border-lime/30'
                        : 'bg-white text-muted-foreground border border-border/50 hover:border-border'
                  }`}
                  style={lesson.id === currentLesson.id ? { backgroundColor: color } : {}}
                >
                  {completedLessons.includes(lesson.id) && lesson.id !== currentLesson.id ? '✅ ' : ''}
                  {lesson.emoji} Leçon {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Decorative */}
        <div className="absolute top-2 right-4 text-3xl opacity-10 animate-[spin_20s_linear_infinite]">📚</div>
      </div>

      {/* Slide Content Area */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-4 sm:py-6">
        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-muted-foreground">
              📖 Diapositive {currentSlideIndex + 1} / {totalSlides}
            </span>
            <div className="flex-1" />
            {/* Read aloud button */}
            {voiceEnabled && (
              <button
                onClick={handleReadAloud}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isSpeaking
                    ? 'text-white shadow-md animate-pulse'
                    : 'bg-white text-muted-foreground border border-border/50 hover:border-border'
                }`}
                style={isSpeaking ? { backgroundColor: color } : {}}
                title={isSpeaking ? 'Arrêter la lecture' : 'Écouter la leçon'}
              >
                {isSpeaking ? '🔊 Écoute...' : '🗣️ Écouter'}
              </button>
            )}
          </div>
          <div className="flex gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  stop()
                  setDirection(i > currentSlideIndex ? 1 : -1)
                  setCurrentSlideIndex(i)
                }}
                className="flex-1 h-2 rounded-full transition-all"
                style={{
                  backgroundColor: i <= currentSlideIndex ? color : `${color}20`,
                  transform: i === currentSlideIndex ? 'scaleY(1.5)' : 'scaleY(1)',
                }}
                aria-label={`Diapositive ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Slide Card */}
        <AnimatePresence mode="wait" custom={direction}>
          {currentSlide && (
            <motion.div
              key={currentSlideIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="rounded-3xl overflow-hidden shadow-xl border-2 border-border/30 bg-white"
            >
              {/* Image section */}
              {currentSlide.image && (
                <div
                  className="relative cursor-pointer group overflow-hidden"
                  onClick={() => setShowImageModal(true)}
                >
                  <div
                    className="w-full h-48 sm:h-56 md:h-64 bg-gradient-to-br flex items-center justify-center"
                    style={{
                      background: `linear-gradient(135deg, ${color}15, ${color}08, ${color}20)`,
                    }}
                  >
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img
                        src={currentSlide.image}
                        alt={currentSlide.title}
                        className="h-full w-full object-contain p-4"
                        loading="lazy"
                      />
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
                      🔍 Agrandir
                    </span>
                  </div>
                </div>
              )}

              {/* Emoji fallback if no image */}
              {!currentSlide.image && (
                <div
                  className="w-full h-32 sm:h-40 flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${color}15, ${color}08, ${color}20)`,
                  }}
                >
                  <motion.span
                    className="text-7xl sm:text-8xl md:text-9xl"
                    animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    {currentSlide.emoji}
                  </motion.span>
                </div>
              )}

              {/* Text content */}
              <div className="p-5 sm:p-6 md:p-8">
                {/* Slide title */}
                <motion.h2
                  className="text-xl sm:text-2xl font-black mb-3"
                  style={{ color }}
                  animate={{ opacity: [0.7, 1] }}
                  transition={{ duration: 0.5 }}
                >
                  {currentSlide.emoji} {currentSlide.title}
                </motion.h2>

                {/* Main content */}
                <p className="text-base sm:text-lg leading-relaxed text-foreground/90 mb-4">
                  {currentSlide.content}
                </p>

                {/* Fun fact */}
                {currentSlide.funFact && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="rounded-2xl p-4"
                    style={{
                      background: `linear-gradient(135deg, ${color}10, ${color}05)`,
                      borderLeft: `4px solid ${color}`,
                    }}
                  >
                    <p className="text-sm font-bold flex items-start gap-2" style={{ color }}>
                      <span className="text-lg shrink-0">💡</span>
                      <span>
                        <span className="opacity-70">Le savais-tu ? </span>
                        {currentSlide.funFact}
                      </span>
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between mt-6 gap-3">
          <button
            onClick={goPrev}
            disabled={isFirstSlide}
            className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
              isFirstSlide
                ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                : 'bg-white text-foreground border-2 border-border/50 hover:border-border shadow-md hover:shadow-lg active:scale-95'
            }`}
          >
            ← Précédent
          </button>

          {isLastSlide ? (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleFinishLesson}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${color}, ${color}dd)`,
                boxShadow: `0 4px 16px ${color}40`,
              }}
            >
              ✅ Terminer la leçon
              {isLessonCompleted && ' (déjà vue)'}
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={goNext}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${color}, ${color}dd)`,
                boxShadow: `0 4px 16px ${color}40`,
              }}
            >
              Suivant →
            </motion.button>
          )}
        </div>

        {/* Quick lesson overview at bottom */}
        {worldLessons.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 mb-4"
          >
            <h3 className="text-sm font-bold text-muted-foreground mb-3">📚 Autres leçons dans ce monde :</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {worldLessons.filter(l => l.id !== currentLesson.id).map((lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => handleSelectLesson(lesson)}
                  className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all hover:shadow-md ${
                    completedLessons.includes(lesson.id)
                      ? 'border-lime/30 bg-lime-50/50'
                      : 'border-border/30 bg-white hover:border-border'
                  }`}
                >
                  <span className="text-2xl">{lesson.emoji}</span>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-bold">{lesson.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{lesson.description}</p>
                  </div>
                  {completedLessons.includes(lesson.id) && (
                    <span className="text-lg">✅</span>
                  )}
                  <span className="text-xs font-bold" style={{ color }}>→</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Image Modal */}
      <AnimatePresence>
        {showImageModal && currentSlide?.image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setShowImageModal(false)}
            role="dialog"
            aria-modal="true"
            aria-label={currentSlide.title}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="max-w-lg w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={currentSlide.image}
                alt={currentSlide.title}
                className="w-full h-auto"
              />
              <div className="p-4 text-center">
                <p className="font-bold" style={{ color }}>
                  {currentSlide.emoji} {currentSlide.title}
                </p>
                <button
                  onClick={() => setShowImageModal(false)}
                  className="mt-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
                  style={{ backgroundColor: color }}
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
