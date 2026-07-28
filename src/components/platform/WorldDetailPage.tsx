'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { getWorldBySlug } from '@/lib/client-db'
import { getLessonsForWorld } from '@/lib/lesson-data'
import type { ActivityData } from '@/types'

const GAME_TYPE_CONFIG: Record<string, { label: string; emoji: string; color: string }> = {
  quiz: { label: 'QUIZ', emoji: '🧠', color: '#FF6B6B' },
  memory: { label: 'MEMORY', emoji: '🃏', color: '#4D96FF' },
  dragdrop: { label: 'DRAG & DROP', emoji: '🎯', color: '#6BCB77' },
  matching: { label: 'MATCHING', emoji: '🔗', color: '#9B59B6' },
  puzzle: { label: 'PUZZLE', emoji: '🧩', color: '#FF9A3C' },
  scramble: { label: 'MOTS MÉLANGÉS', emoji: '🔤', color: '#2EC4B6' },
}

export function WorldDetailPage() {
  const navigate = useAppStore((s) => s.navigate)
  const currentWorld = useAppStore((s) => s.currentWorld)
  const currentChild = useAppStore((s) => s.currentChild)
  const setCurrentActivities = useAppStore((s) => s.setCurrentActivities)
  const setCurrentActivity = useAppStore((s) => s.setCurrentActivity)
  const currentActivities = useAppStore((s) => s.currentActivities)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentWorld) return
    const loadActivities = () => {
      setLoading(true)
      try {
        const data = getWorldBySlug(currentWorld.slug, currentChild?.id)
        if (data) {
          const activities: ActivityData[] = data.activities.map((a) => ({
            id: a.id,
            worldId: a.worldId,
            name: a.name,
            description: a.description,
            type: a.type,
            emoji: a.emoji,
            difficulty: a.difficulty,
            xpReward: a.xpReward,
            coinsReward: a.coinsReward,
            starsMax: a.starsMax,
            minAge: a.minAge,
            maxAge: a.maxAge,
            orderIndex: a.orderIndex,
            bestScore: a.bestScore || 0,
            bestStars: a.bestStars || 0,
            completed: a.completed || false,
            attempts: a.attempts || 0,
          }))
          setCurrentActivities(activities)
        }
      } catch (e) {
        console.error('Failed to load activities:', e)
      } finally {
        setLoading(false)
      }
    }
    loadActivities()
  }, [currentWorld, currentChild, setCurrentActivities])

  const handlePlay = (activity: ActivityData) => {
    setCurrentActivity(activity)
    navigate('play-game')
  }

  const handleStartLesson = () => {
    navigate('lessons')
  }

  const completedLessons = useAppStore((s) => s.completedLessons)
  const setCurrentLesson = useAppStore((s) => s.setCurrentLesson)

  const worldLessons = useMemo(() => {
    if (!currentWorld) return []
    return getLessonsForWorld(currentWorld.id)
  }, [currentWorld])

  const completedWorldLessons = worldLessons.filter(l => completedLessons.includes(l.id)).length

  if (!currentWorld) {
    navigate('world-map')
    return null
  }

  const color = currentWorld.color
  const completedCount = currentActivities.filter((a) => a.completed).length
  const totalCount = currentActivities.length
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center animated-bg">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="text-6xl mb-4"
        >
          {currentWorld.emoji}
        </motion.div>
        <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-muted-foreground font-medium">
          Chargement des activités...
        </motion.p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Breadcrumb header */}
      <div
        className="border-b border-border sticky top-0 z-10 backdrop-blur-sm"
        style={{ background: `linear-gradient(90deg, ${color}15, ${color}05)` }}
      >
        <div className="max-w-4xl mx-auto px-4 py-3">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
            <button onClick={() => navigate('world-map')} className="hover:text-foreground transition-colors">
              🗺️ Carte des mondes
            </button>
            <span className="mx-1">›</span>
            <span style={{ color }} className="font-bold">{currentWorld.emoji} {currentWorld.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('world-map')}
              className="text-sm font-bold hover:opacity-80 transition-opacity flex items-center gap-1"
              style={{ color }}
            >
              ← Retour
            </button>
          </div>
        </div>
      </div>

      {/* World Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color}18, ${color}08, ${color}15)`,
        }}
      >
        <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="text-5xl sm:text-6xl"
            >
              {currentWorld.emoji}
            </motion.div>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-black" style={{ color }}>
                {currentWorld.name}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">{currentWorld.description}</p>
            </div>
          </div>

          {/* Progress summary */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 flex items-center gap-3"
          >
            <div className="flex-1 h-3 rounded-full bg-black/5 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${color}, ${color}bb)`,
                boxShadow: `0 0 8px ${color}40`,
                }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            <span className="text-sm font-bold shrink-0" style={{ color }}>
              {completedCount}/{totalCount}
            </span>
            <span className="text-xs text-muted-foreground shrink-0">terminées</span>
          </motion.div>
        </div>

        {/* Decorative shapes */}
        <div className="absolute top-2 right-4 text-4xl opacity-10 animate-[spin_20s_linear_infinite]">✦</div>
        <div className="absolute bottom-2 right-16 text-3xl opacity-10 animate-[spin_15s_linear_infinite_reverse]">✧</div>
      </motion.div>

      {/* Lessons Section */}
      {worldLessons.length > 0 && (
        <div className="max-w-4xl mx-auto px-4 pt-6 sm:pt-8">
          <motion.div
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="rounded-3xl overflow-hidden shadow-lg mb-6"
            style={{
              background: `linear-gradient(135deg, ${color}12, ${color}05)`,
              border: `2px solid ${color}25`,
            }}
          >
            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <motion.span
                  animate={{ rotate: [0, 15, -15, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-4xl"
                >
                  📚
                </motion.span>
                <div className="flex-1">
                  <h2 className="text-lg sm:text-xl font-black" style={{ color }}>
                    Cours — Apprends avant de jouer !
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Lis les leçons pour mieux réussir les quiz
                  </p>
                </div>
                <span className="text-sm font-bold px-3 py-1.5 rounded-full" style={{
                  backgroundColor: completedWorldLessons === worldLessons.length ? '#6BCB7720' : `${color}15`,
                  color: completedWorldLessons === worldLessons.length ? '#6BCB77' : color,
                }}>
                  {completedWorldLessons}/{worldLessons.length} terminées
                </span>
              </div>

              {/* Lesson cards */}
              <div className="space-y-2">
                {worldLessons.map((lesson, i) => {
                  const isCompleted = completedLessons.includes(lesson.id)
                  return (
                    <motion.button
                      key={lesson.id}
                      initial={{ x: -30, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.05 + i * 0.06, type: 'spring', stiffness: 200, damping: 20 }}
                      whileHover={{ x: 4, scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => {
                        setCurrentLesson(lesson)
                        handleStartLesson()
                      }}
                      className={`w-full text-left rounded-2xl p-3 sm:p-4 flex items-center gap-3 transition-all ${
                        isCompleted
                          ? 'border-2 border-lime/30 bg-lime-50/50'
                          : 'border-2 border-border/30 bg-white hover:border-border/60 hover:shadow-md'
                      }`}
                    >
                      <div
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-xl sm:text-2xl shrink-0"
                        style={{ background: `linear-gradient(135deg, ${color}15, ${color}08)` }}
                      >
                        {lesson.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-black text-sm sm:text-base truncate">Leçon {i + 1} : {lesson.title}</h3>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">{lesson.description}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs">
                          <span className="px-2 py-0.5 rounded-md font-bold" style={{
                            backgroundColor: `${color}10`,
                            color,
                          }}>
                            📖 {lesson.slides.length} diapositives
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {isCompleted ? (
                          <span className="text-lg">✅</span>
                        ) : (
                          <motion.span
                            className="text-lg"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            🆕
                          </motion.span>
                        )}
                        <span className="text-xs font-bold" style={{ color }}>
                          {isCompleted ? 'Relire' : 'Commencer'} →
                        </span>
                      </div>
                    </motion.button>
                  )
                })}
              </div>

              {/* Quick start button */}
              <div className="mt-4 flex justify-center">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    // Start from first incomplete lesson, or first lesson
                    const nextLesson = worldLessons.find(l => !completedLessons.includes(l.id)) || worldLessons[0]
                    setCurrentLesson(nextLesson)
                    handleStartLesson()
                  }}
                  className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${color}, ${color}dd)`,
                    boxShadow: `0 4px 16px ${color}40`,
                  }}
                >
                  📚 {completedWorldLessons > 0 ? 'Continuer les cours' : 'Commencer les cours'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Activities */}
      <div className="flex-1 max-w-4xl mx-auto px-4 py-6 sm:py-8">
        <motion.h2
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-xl font-black mb-5 flex items-center gap-2"
        >
          🎯 Teste tes connaissances
        </motion.h2>

        <div className="space-y-3">
          {currentActivities.map((activity, i) => {
            const typeConfig = GAME_TYPE_CONFIG[activity.type] || GAME_TYPE_CONFIG.quiz
            const isCompleted = activity.completed

            return (
              <motion.button
                key={activity.id}
                initial={{ x: -40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.05 + i * 0.06, type: 'spring', stiffness: 200, damping: 20 }}
                whileHover={{ x: 6, scale: 1.01, boxShadow: `0 8px 24px rgba(0,0,0,0.1)` }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handlePlay(activity)}
                className={`w-full text-left rounded-2xl overflow-hidden shadow-md border-2 transition-all ${
                  isCompleted
                    ? 'border-lime/30 bg-white'
                    : 'border-border/50 bg-white hover:border-border'
                }`}
              >
                <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4">
                  {/* Type color bar */}
                  <div
                    className="w-1.5 self-stretch rounded-full"
                    style={{ backgroundColor: typeConfig.color }}
                  />

                  {/* Activity icon */}
                  <div
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-2xl sm:text-3xl shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${typeConfig.color}15, ${typeConfig.color}08)`,
                    }}
                  >
                    {activity.emoji}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-black text-sm sm:text-base truncate">{activity.name}</h3>
                      <span
                        className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase text-white"
                        style={{ backgroundColor: typeConfig.color }}
                      >
                        {typeConfig.emoji} {typeConfig.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-xs">
                      <span className="px-2 py-0.5 rounded-md bg-sun/10 text-sun font-bold">
                        ⭐ +{activity.xpReward}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-orange/10 text-orange font-bold">
                        🪙 +{activity.coinsReward}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-gray-100 text-muted-foreground font-bold">
                        📊 Niv.{activity.difficulty}
                      </span>
                    </div>
                  </div>

                  {/* Stars & Action */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <motion.span
                          key={s}
                          className={`text-lg ${s <= activity.bestStars ? 'star-filled star-twinkle' : 'star-empty'}`}
                          animate={isCompleted && s <= activity.bestStars ? { scale: [1, 1.3, 1] } : {}}
                          transition={{ delay: s * 0.1, duration: 0.3 }}
                        >
                          ★
                        </motion.span>
                      ))}
                    </div>
                    {activity.attempts > 0 && (
                      <span className="text-[10px] text-muted-foreground font-medium">{activity.bestScore}%</span>
                    )}
                    <span
                      className="text-xs font-bold mt-0.5 whitespace-nowrap"
                      style={{ color }}
                    >
                      {activity.attempts > 0 ? '🔄 Rejouer' : '▶️ Jouer'} →
                    </span>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>

        {currentActivities.length === 0 && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-16"
          >
            <motion.span
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-4 block"
            >
              🚧
            </motion.span>
            <p className="text-lg font-bold text-muted-foreground">Bientôt disponible !</p>
            <p className="text-sm text-muted-foreground mt-1">Reviens bientôt pour de nouvelles activités !</p>
          </motion.div>
        )}
      </div>

      {/* Footer padding */}
      <div className="h-4" />
    </div>
  )
}
