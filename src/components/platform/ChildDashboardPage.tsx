'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { getRank } from '@/lib/ranks'
import { getAvatarEmoji, getNextLevelXP } from '@/lib/utils'
import { ProgressCard } from './ProgressCard'
import type { WorldData, AchievementData } from '@/types'

interface RecentActivity {
  activityId: string
  activityName: string
  activityEmoji: string
  score: number
  starsEarned: number
  updatedAt: string
}

// Animated counter component
function DashboardCounter({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [display, setDisplay] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    const startTime = Date.now()

    const tick = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(target * eased))
      if (progress < 1) requestAnimationFrame(tick)
    }
    const timer = setTimeout(() => requestAnimationFrame(tick), 300)
    return () => clearTimeout(timer)
  }, [target, duration])

  return <>{display.toLocaleString('fr-FR')}</>
}

// Demo streak data (used when no real streak data exists)
const DEMO_STREAK_DAYS = ['2025-07-19', '2025-07-20', '2025-07-21', '2025-07-22', '2025-07-23', '2025-07-24', '2025-07-25']
const DEMO_BEST_STREAK = 7

// Streak Calendar component
function StreakCalendar({ streakDays, bestStreak, currentStreak }: { streakDays: string[]; bestStreak: number; currentStreak: number }) {
  const today = new Date()
  const dayOfWeek = today.getDay() // 0=Sun, 1=Mon...
  const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1

  // Generate this week's 7 days (Mon to Sun)
  const weekDays = useMemo(() => {
    const days = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(today)
      d.setDate(today.getDate() - mondayOffset + i)
      days.push({
        date: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''),
        dayNum: d.getDate(),
        isToday: d.toISOString().slice(0, 10) === today.toISOString().slice(0, 10),
        isPlayed: streakDays.includes(d.toISOString().slice(0, 10)),
        // Check if this day is part of the current active streak (consecutive days ending today)
        isActive: (() => {
          if (!streakDays.includes(d.toISOString().slice(0, 10))) return false
          const todayStr = today.toISOString().slice(0, 10)
          const diffDays = Math.floor((new Date(todayStr).getTime() - new Date(d.toISOString().slice(0, 10)).getTime()) / (1000 * 60 * 60 * 24))
          return diffDays < currentStreak
        })(),
      })
    }
    return days
  }, [today, mondayOffset, streakDays, currentStreak])

  const motivationMessages = currentStreak >= 7
    ? ['🔥 Incroyable ! Tu es en feu !', '🌟 Champion de la régularité !', '💪 Personne ne t\'arrête !']
    : currentStreak >= 3
    ? ['🎯 Continue comme ça !', '⭐ Super série en cours !', '🚀 Tu es sur la bonne voie !']
    : currentStreak > 0
    ? ['👏 Bien commencé !', '✨ Continue ta série !', '🎯 Reviens demain !']
    : ['🌱 Commence ta série aujourd\'hui !', '🎮 Joue pour démarrer !', '⭐ Un jour à la fois !']

  const motivationMsg = motivationMessages[Math.floor(Math.random() * motivationMessages.length)]

  return (
    <div className="bg-white rounded-2xl p-5 shadow-lg border border-border/30 relative overflow-hidden">
      {/* Decorative gradient top */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-coral via-orange to-sun" />

      {/* Header with streak info */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-black text-lg flex items-center gap-2">
            <span className="streak-flame">🔥</span>
            Série quotidienne
          </h3>
          <p className="text-xs text-muted-foreground">Reviens chaque jour pour garder ta série !</p>
        </div>
        <div className="flex gap-3">
          <div className="text-center">
            <motion.div
              className="text-2xl font-black"
              key={currentStreak}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              style={{ color: currentStreak > 0 ? '#FF6B6B' : '#ccc' }}
            >
              {currentStreak}
            </motion.div>
            <div className="text-[10px] text-muted-foreground">jours</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black text-sun">🏆</div>
            <div className="text-[10px] text-muted-foreground">Record: {bestStreak}</div>
          </div>
        </div>
      </div>

      {/* Weekly calendar strip */}
      <div className="flex justify-between gap-1.5 sm:gap-2 px-1 mb-4">
        {weekDays.map((day, i) => (
          <motion.div
            key={day.date}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.06, type: 'spring' }}
            className="flex flex-col items-center gap-1 flex-1"
          >
            <span className="text-[10px] font-bold text-muted-foreground uppercase">{day.label}</span>
            <div
              className={`streak-day ${day.isPlayed ? (day.isActive ? 'streak-day-active' : 'streak-day-played') : 'streak-day-empty'} ${day.isToday ? 'streak-day-today' : ''}`}
            >
              {day.isPlayed && day.isActive ? (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-sm"
                >🔥</motion.span>
              ) : day.isPlayed ? (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-sm"
                >✅</motion.span>
              ) : (
                <span className="text-xs">{day.dayNum}</span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Motivational message */}
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className={`text-center text-sm font-bold px-4 py-2 rounded-xl motivation-banner ${currentStreak >= 3 ? 'bg-gradient-to-r from-coral/10 via-orange/10 to-sun/10' : 'bg-gray-50'}`}
      >
        {motivationMsg}
      </motion.div>
    </div>
  )
}

export function ChildDashboardPage() {
  const navigate = useAppStore((s) => s.navigate)
  const currentChild = useAppStore((s) => s.currentChild)
  const worlds = useAppStore((s) => s.worlds)
  const setWorlds = useAppStore((s) => s.setWorlds)
  const [achievements, setAchievements] = useState<AchievementData[]>([])
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentChild) return
    const fetchData = async () => {
      setLoading(true)
      try {
        const [worldsRes, achRes, childRes] = await Promise.all([
          fetch(`/api/worlds?childId=${currentChild.id}`),
          fetch(`/api/achievements?childId=${currentChild.id}`),
          fetch(`/api/child/${currentChild.id}`),
        ])
        if (worldsRes.ok) {
          const data = await worldsRes.json()
          setWorlds(data.map((w: any) => ({
            id: w.id, name: w.name, slug: w.slug, description: w.description,
            emoji: w.emoji, color: w.color, minAge: w.minAge, maxAge: w.maxAge,
            orderIndex: w.orderIndex, unlockLevel: w.unlockLevel,
            activityCount: w.totalActivities || 0, completedCount: w.completedActivities || 0,
          })))
        }
        if (achRes.ok) {
          const data = await achRes.json()
          setAchievements(data.map((a: any) => ({
            id: a.id, name: a.name, description: a.description,
            emoji: a.emoji, unlocked: !!a.unlockedAt, unlockedAt: a.unlockedAt,
          })))
        }
        if (childRes.ok) {
          const childData = await childRes.json()
          const progress = childData.progress || []
          setRecentActivities(progress.slice(0, 5).map((p: any) => ({
            activityId: p.activityId,
            activityName: p.activity?.name || 'Activité',
            activityEmoji: p.activity?.emoji || '🎮',
            score: p.bestScore || 0,
            starsEarned: p.starsEarned || 0,
            updatedAt: p.updatedAt || p.createdAt,
          })))
        }
      } catch (e) {
        console.error('Failed to fetch dashboard data:', e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [currentChild, setWorlds])

  if (!currentChild) {
    navigate('welcome')
    return null
  }

  const avatarEmoji = getAvatarEmoji(currentChild.avatarSeed)
  const unlockedAchievements = achievements.filter(a => a.unlocked)
  const totalActivities = worlds.reduce((sum, w) => sum + w.activityCount, 0)
  const completedActivities = worlds.reduce((sum, w) => sum + w.completedCount, 0)

  const xpForNextLevel = getNextLevelXP(currentChild.level)
  const xpProgress = xpForNextLevel > 0 ? Math.min((currentChild.xp / xpForNextLevel) * 100, 100) : 100

  const { title, emoji: rankEmoji, color: rankColor } = getRank(currentChild.level)

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center animated-bg">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-6xl mb-4">{avatarEmoji}</motion.div>
        <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-muted-foreground font-medium">Chargement du profil...</motion.p>
      </div>
    )
  }

  return (
    <div className="page-enter min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-coral/10 via-sky/10 to-lime/10 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => navigate('world-map')} className="text-sm text-muted-foreground hover:text-foreground">
            ← Monde
          </button>
          <h1 className="font-black text-lg rainbow-text">Mon Profil</h1>
          <div className="flex items-center gap-2">
            <ProgressCard />
            <button onClick={() => navigate('world-map')} className="text-sm font-bold text-coral squish">
              🗺️ Jouer
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="glass-card ribbon bg-white rounded-2xl p-6 shadow-xl mb-6 relative overflow-hidden"
        >
          {/* Decorative gradient */}
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10" style={{ background: `radial-gradient(circle, ${rankColor}, transparent)`, transform: 'translate(30%, -30%)' }} />

          <div className="relative flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar with animated border */}
            <div className="relative">
              <div className="w-28 h-28 rounded-full flex items-center justify-center shadow-xl p-1 gradient-animate breathe glow-ring" style={{ background: `linear-gradient(135deg, ${rankColor}, #FF6B6B, ${rankColor})` }}>
                <div className="w-full h-full rounded-full bg-gradient-to-br from-coral to-pink flex items-center justify-center">
                  <span className="text-5xl">{avatarEmoji}</span>
                </div>
              </div>
              {/* Level badge */}
              <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-gradient-to-br from-sun to-orange flex items-center justify-center text-sm font-black text-white shadow-md glowing-badge celebrate" style={{ animationDelay: '0.5s' }}>
                {currentChild.level}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                <h2 className="text-2xl font-black">{currentChild.name}</h2>
                <span className="text-xl float-badge-bob">{rankEmoji}</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white magic-sparkle" style={{ backgroundColor: rankColor }}>
                  {title}
                </span>
                <span className="text-xs text-muted-foreground">{currentChild.age} ans</span>
              </div>

              {/* Animated XP progress bar with gradient fill and shimmer */}
              <div className="max-w-xs mx-auto sm:mx-0">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span className="font-bold" style={{ color: rankColor }}>Niveau {currentChild.level}</span>
                  <span>{currentChild.xp} / {xpForNextLevel} XP</span>
                </div>
                <div className="w-full h-4 rounded-full bg-black/5 overflow-hidden progress-bar-gradient">
                  <motion.div
                    className="h-full rounded-full shimmer-progress xp-bar-gradient"
                    initial={{ width: 0 }}
                    animate={{ width: `${xpProgress}%` }}
                    transition={{ delay: 0.3, duration: 1.2 }}
                    style={{ position: 'relative', zIndex: 1, background: `linear-gradient(90deg, ${rankColor}, ${rankColor}cc)` }}
                  />
                </div>
              </div>
            </div>

            {/* Stats with icons and color-coded values */}
            <div className="flex sm:flex-col gap-4 sm:gap-3">
              {[
                { emoji: '⭐', value: currentChild.stars, label: 'Étoiles', color: '#FFD93D' },
                { emoji: '🪙', value: currentChild.coins, label: 'Pièces', color: '#FF9A3C' },
                { emoji: '🔥', value: currentChild.streak, label: 'Série', color: '#FF6B6B' },
              ].map((s) => (
                <motion.div
                  key={s.label}
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="text-center p-2 rounded-xl stat-card-colored squish"
                  style={{ backgroundColor: `${s.color}08`, minWidth: '72px' }}
                >
                  <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl" style={{ backgroundColor: s.color }} />
                  <span className="text-xl">{s.emoji}</span>
                  <div className="text-lg font-black" style={{ color: s.color }}>
                    <DashboardCounter target={s.value} />
                  </div>
                  <div className="text-[10px] text-muted-foreground">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Quick Stats - Better stat cards with icons and color-coded values */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { emoji: '🌍', label: 'Mondes visités', value: worlds.filter(w => w.completedCount > 0).length, total: worlds.length, color: '#4D96FF', bgColor: 'from-sky/15 to-sky/5' },
            { emoji: '🎮', label: 'Activités', value: completedActivities, total: totalActivities, color: '#6BCB77', bgColor: 'from-lime/15 to-lime/5' },
            { emoji: '🏆', label: 'Succès', value: unlockedAchievements.length, total: achievements.length, color: '#FFD93D', bgColor: 'from-sun/15 to-sun/5' },
            { emoji: '⚡', label: 'XP Total', value: currentChild.xp, total: null, color: '#FF6B6B', bgColor: 'from-coral/15 to-coral/5' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.1, type: 'spring' }}
              whileHover={{ y: -4, shadow: 'lg' }}
              className={`rounded-xl p-4 shadow-md text-center border border-border/30 card-tilt squish bg-gradient-to-br ${stat.bgColor} stat-card-colored relative overflow-hidden`}
            >
              <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl" style={{ backgroundColor: stat.color }} />
              <span className="text-2xl block mb-1">{stat.emoji}</span>
              <div className="text-xl font-black" style={{ color: stat.color }}>
                <DashboardCounter target={stat.value} />
                {stat.total ? <span className="text-sm text-muted-foreground font-normal">/{stat.total}</span> : ''}
              </div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Recent Activities */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-6"
        >
          <h3 className="font-black text-lg mb-3 flex items-center gap-2">
            📋 Dernières activités
          </h3>
          {recentActivities.length > 0 ? (
            <div className="space-y-2">
              {recentActivities.map((activity, i) => (
                <motion.div
                  key={activity.activityId + i}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.6 + i * 0.08 }}
                  className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3 border border-border/30 hover:shadow-md transition-shadow squish stat-card-colored relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl" style={{ 
                    backgroundColor: activity.score >= 80 ? '#6BCB77' : activity.score >= 60 ? '#FFD93D' : '#FF6B6B' 
                  }} />
                  {/* Timeline dot */}
                  <div className="flex flex-col items-center gap-0.5">
                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: activity.score >= 80 ? '#6BCB77' : activity.score >= 60 ? '#FFD93D' : '#FF6B6B' }} />
                    {i < recentActivities.length - 1 && <div className="w-0.5 h-6 bg-gray-200" />}
                  </div>
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{activity.activityEmoji}</span>
                      <span className="font-bold text-sm truncate">{activity.activityName}</span>
                    </div>
                  </div>
                  {/* Score */}
                  <div className="text-right shrink-0">
                    <div className="text-sm font-black" style={{ color: activity.score >= 80 ? '#6BCB77' : activity.score >= 60 ? '#FFD93D' : '#FF6B6B' }}>{activity.score}%</div>
                    <div className="text-xs">
                      {Array.from({ length: 3 }, (_, s) => (
                        <span key={s} className={s < activity.starsEarned ? 'text-sun' : 'text-gray-300'}>★</span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-6 shadow-sm text-center border border-border/30">
              <motion.span className="text-4xl block mb-2" animate={{ y: [0, -5, 0] }} transition={{ duration: 2, repeat: Infinity }}>🚀</motion.span>
              <p className="text-muted-foreground text-sm">Aucune activité encore — Commence à explorer !</p>
            </div>
          )}
        </motion.div>

        {/* Daily Streak Calendar */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mb-6"
        >
          <StreakCalendar
            streakDays={currentChild.streakDays?.length ? currentChild.streakDays : DEMO_STREAK_DAYS}
            bestStreak={currentChild.bestStreak || DEMO_BEST_STREAK}
            currentStreak={currentChild.streak}
          />
        </motion.div>

        {/* Achievements - with unlock animation and locked silhouettes */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mb-6"
        >
          <h3 className="font-black text-lg mb-3 flex items-center gap-2">
            🏆 Succès
            <span className="text-sm font-normal text-muted-foreground">({unlockedAchievements.length}/{achievements.length})</span>
          </h3>
          <div className="stagger-in grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {achievements.map((ach, i) => (
              <motion.div
                key={ach.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.9 + i * 0.04, type: ach.unlocked ? 'spring' : 'tween' }}
                whileHover={{ scale: 1.05, y: -4 }}
                className={`rounded-xl p-3 text-center shadow-sm transition-all cursor-default overflow-hidden relative ${
                  ach.unlocked
                    ? 'glow-ring bg-gradient-to-br from-sun/20 to-orange/20 border-2 border-sun/30 achievement-unlocked'
                    : 'bg-gray-50 border border-gray-200 achievement-locked'
                }`}
                style={{ animationDelay: ach.unlocked ? `${0.9 + i * 0.04}s` : '0s' }}
              >
                {/* Shimmer for unlocked */}
                {ach.unlocked && <div className="absolute inset-0 shimmer pointer-events-none" />}
                <span className={`text-2xl block mb-1 relative z-10 ${ach.unlocked ? 'sparkle' : ''}`}>
                  {ach.unlocked ? ach.emoji : '🔒'}
                </span>
                <div className="text-xs font-bold truncate relative z-10">{ach.unlocked ? ach.name : '???'}</div>
                <div className="text-[9px] text-muted-foreground line-clamp-1 relative z-10">{ach.unlocked ? ach.description : 'Non débloqué'}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* World Progress - with mini progress bars */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <h3 className="font-black text-lg mb-3 flex items-center gap-2">
            📊 Progression par monde
          </h3>
          <div className="space-y-3">
            {worlds.map((world, i) => {
              const pct = world.activityCount > 0 ? Math.round((world.completedCount / world.activityCount) * 100) : 0
              return (
                <motion.div
                  key={world.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 1.1 + i * 0.05 }}
                  className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3 border border-border/30 hover:shadow-md transition-shadow float-shadow squish stat-card-colored relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl" style={{ backgroundColor: world.color }} />
                  <motion.span
                    className="text-2xl shrink-0"
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                  >
                    {world.emoji}
                  </motion.span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-bold truncate" style={{ color: world.color }}>{world.name}</span>
                      <span className="text-muted-foreground shrink-0">
                        {world.completedCount}/{world.activityCount}
                        {pct > 0 && <span className="ml-1 font-bold" style={{ color: world.color }}>{pct}%</span>}
                      </span>
                    </div>
                    {/* Mini progress bar */}
                    <div className="mini-progress-bar">
                      <motion.div
                        className={`mini-progress-bar-fill shimmer-progress ${pct === 100 ? 'progress-glow' : ''}`}
                        style={{ 
                          backgroundColor: world.color,
                          width: `${pct}%`,
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 1.2 + i * 0.05, duration: 0.8 }}
                      />
                    </div>
                  </div>
                  {pct === 100 && <span className="text-lime text-lg shrink-0 celebrate">✅</span>}
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Logout */}
        <div className="text-center mt-8 mb-4">
          <button
            onClick={() => { useAppStore.getState().resetApp() }}
            className="text-sm text-muted-foreground hover:text-destructive transition-colors px-4 py-2 rounded-lg hover:bg-destructive/5"
          >
            🔄 Changer de profil
          </button>
        </div>
      </div>
    </div>
  )
}
