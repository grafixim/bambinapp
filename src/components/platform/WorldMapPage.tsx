'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { RANK_EMOJIS, RANK_TITLES } from '@/lib/ranks'
import { getAvatarEmoji, getNextLevelXP } from '@/lib/utils'
import type { WorldData, ActivityData } from '@/types'

// Parallax tilt card wrapper
function TiltCard({ children, color, className = '' }: { children: React.ReactNode; color: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 300, damping: 30 })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), { stiffness: 300, damping: 30 })

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    x.set(px)
    y.set(py)
  }, [x, y])

  const handleMouseLeave = useCallback(() => {
    x.set(0)
    y.set(0)
  }, [x, y])

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        '--glow-color': color,
      } as React.CSSProperties}
      className={className}
    >
      {children}
    </div>
  )
}

// Star rating from percentage
function WorldStarRating({ progress }: { progress: number }) {
  const starCount = progress >= 100 ? 3 : progress >= 50 ? 2 : progress > 0 ? 1 : 0
  return (
    <div className="flex gap-0.5 mt-1.5">
      {[0, 1, 2].map((i) => (
        <span key={i} className={`mini-star ${i < starCount ? 'mini-star-filled' : 'mini-star-empty'}`}>
          ★
        </span>
      ))}
    </div>
  )
}

// Animated counter component
function AnimatedStatCounter({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [display, setDisplay] = useState(0)
  const hasStarted = useRef(false)

  useEffect(() => {
    if (hasStarted.current) return
    hasStarted.current = true
    const startTime = Date.now()

    const tick = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(target * eased))
      if (progress < 1) requestAnimationFrame(tick)
    }
    const timer = setTimeout(() => requestAnimationFrame(tick), 800)
    return () => clearTimeout(timer)
  }, [target, duration])

  return <>{display.toLocaleString('fr-FR')}</>
}

// Progress Ring SVG component
function ProgressRing({ progress, size = 56, strokeWidth = 4, color }: { progress: number; size?: number; strokeWidth?: number; color: string }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (progress / 100) * circumference

  return (
    <svg width={size} height={size} className="shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeOpacity={0.15}
        strokeWidth={strokeWidth}
      />
      <circle
        className="progress-ring-circle"
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
      />
    </svg>
  )
}

// Animated level-up progress bar for header
function LevelUpBar({ level, xp }: { level: number; xp: number }) {
  const nextXP = getNextLevelXP(level)
  const progress = nextXP > 0 ? Math.min((xp / nextXP) * 100, 100) : 100
  return (
    <div className="w-20 levelup-bar mt-0.5">
      <motion.div
        className="levelup-bar-fill"
        style={{ background: `linear-gradient(90deg, #FF6B6B, #FFD93D)`, width: `${progress}%` }}
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 1, delay: 0.5 }}
      />
    </div>
  )
}

export function WorldMapPage() {
  const navigate = useAppStore((s) => s.navigate)
  const currentChild = useAppStore((s) => s.currentChild)
  const setCurrentWorld = useAppStore((s) => s.setCurrentWorld)
  const setCurrentActivities = useAppStore((s) => s.setCurrentActivities)
  const setCurrentActivity = useAppStore((s) => s.setCurrentActivity)
  const setWorlds = useAppStore((s) => s.setWorlds)
  const setShowSettings = useAppStore((s) => s.setShowSettings)
  const setShowTutorial = useAppStore((s) => s.setShowTutorial)
  const worlds = useAppStore((s) => s.worlds)
  const [loading, setLoading] = useState(true)
  const [dailyChallenge, setDailyChallenge] = useState<{ world: WorldData; activity: ActivityData } | null>(null)
  const [showDailyBonus, setShowDailyBonus] = useState(false)
  const updateChildStats = useAppStore((s) => s.updateChildStats)
  const [scrollY, setScrollY] = useState(0)

  // Parallax scroll tracking
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const fetchWorlds = async () => {
      try {
        const res = await fetch(`/api/worlds${currentChild ? `?childId=${currentChild.id}` : ''}`)
        if (res.ok) {
          const data: WorldData[] = await res.json()
          const mapped = data.map((w: any) => ({
            id: w.id,
            name: w.name,
            slug: w.slug,
            description: w.description,
            emoji: w.emoji,
            color: w.color,
            minAge: w.minAge,
            maxAge: w.maxAge,
            orderIndex: w.orderIndex,
            unlockLevel: w.unlockLevel,
            activityCount: w.totalActivities || w._count?.activities || 0,
            completedCount: w.completedActivities || 0,
          }))
          setWorlds(mapped)

          // Pick daily challenge (use date as seed for consistency)
          const today = new Date().toISOString().slice(0, 10)
          const dayNum = today.split('-').reduce((a, b) => a + parseInt(b), 0)
          const eligibleWorlds = mapped.filter((w: WorldData) => !currentChild || w.unlockLevel <= (currentChild?.level || 1))
          if (eligibleWorlds.length > 0) {
            const worldIdx = dayNum % eligibleWorlds.length
            const selectedWorld = eligibleWorlds[worldIdx]
            // Fetch activities for this world
            const worldRes = await fetch(`/api/worlds/${selectedWorld.slug}${currentChild ? `?childId=${currentChild.id}` : ''}`)
            if (worldRes.ok) {
              const worldData = await worldRes.json()
              const activities: ActivityData[] = (worldData.activities || []).map((a: any) => ({
                id: a.id,
                name: a.name,
                description: a.description,
                emoji: a.emoji,
                type: a.type,
                difficulty: a.difficulty,
                xpReward: a.xpReward,
                coinsReward: a.coinsReward,
                orderIndex: a.orderIndex,
                bestScore: a.progress?.[0]?.bestScore || 0,
                starsEarned: a.progress?.[0]?.starsEarned || 0,
                worldSlug: selectedWorld.slug,
              }))
              if (activities.length > 0) {
                const actIdx = dayNum % activities.length
                setDailyChallenge({ world: selectedWorld, activity: activities[actIdx] })
              }
            }
          }
        }
      } catch (e) {
        console.error('Failed to fetch worlds:', e)
      } finally {
        setLoading(false)
      }
    }
    // Check daily login bonus
    if (currentChild) {
      const today = new Date().toISOString().slice(0, 10)
      const lastPlayed = currentChild.lastPlayed ? currentChild.lastPlayed.slice(0, 10) : null
      if (lastPlayed !== today) {
        setTimeout(() => setShowDailyBonus(true), 800)
      }
    }

    fetchWorlds()
  }, [currentChild, setWorlds])

  const handleCollectDailyBonus = useCallback(() => {
    if (!currentChild) return
    const bonusXP = 20
    const bonusCoins = 10
    updateChildStats({
      activityId: 'daily-bonus',
      score: 100,
      starsEarned: 0,
      xpGained: bonusXP,
      coinsGained: bonusCoins,
      completed: true,
    })
    setShowDailyBonus(false)
  }, [currentChild, updateChildStats])

  const handleSelectWorld = useCallback((world: WorldData) => {
    setCurrentWorld(world)
    navigate('world-detail')
  }, [setCurrentWorld, navigate])

  const handleDailyChallenge = useCallback(() => {
    if (!dailyChallenge) return
    setCurrentWorld(dailyChallenge.world)
    // Fetch full activities list for the world
    fetch(`/api/worlds/${dailyChallenge.world.slug}${currentChild ? `?childId=${currentChild.id}` : ''}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.activities) {
          const activities: ActivityData[] = data.activities.map((a: any) => ({
            id: a.id,
            name: a.name,
            description: a.description,
            emoji: a.emoji,
            type: a.type,
            difficulty: a.difficulty,
            xpReward: a.xpReward,
            coinsReward: a.coinsReward,
            orderIndex: a.orderIndex,
            bestScore: a.progress?.[0]?.bestScore || 0,
            starsEarned: a.progress?.[0]?.starsEarned || 0,
            worldSlug: dailyChallenge.world.slug,
          }))
          setCurrentActivities(activities)
          const act = activities.find(a => a.id === dailyChallenge.activity.id) || activities[0]
          if (act) setCurrentActivity(act)
          navigate('play-game')
        }
      })
  }, [dailyChallenge, currentChild, setCurrentWorld, setCurrentActivities, setCurrentActivity, navigate])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center animated-bg">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-6xl mb-4">🌍</motion.div>
        <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-muted-foreground font-medium">Chargement des mondes...</motion.p>
      </div>
    )
  }

  const parallaxY1 = scrollY * 0.03
  const parallaxY2 = scrollY * 0.06

  return (
    <div className="page-enter gradient-mesh min-h-screen relative">
      {/* Parallax background blobs */}
      <div
        className="morph-blob parallax-blob"
        style={{
          top: '15%',
          left: '-5%',
          background: 'linear-gradient(135deg, rgba(255,107,107,0.12), rgba(255,217,61,0.08))',
          animationDelay: '-2s',
          transform: `translateY(${parallaxY1}px)`,
        }}
      />
      <div
        className="morph-blob parallax-blob"
        style={{
          top: '50%',
          right: '-5%',
          background: 'linear-gradient(135deg, rgba(77,150,255,0.12), rgba(107,203,119,0.08))',
          animationDelay: '-4s',
          width: '250px',
          height: '250px',
          transform: `translateY(${parallaxY2}px)`,
        }}
      />

      {/* Header */}
      <div className="gradient-shift bg-gradient-to-r from-coral/10 via-sky/10 to-lime/10 border-b border-border sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('welcome')} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ← Accueil
            </button>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowTutorial(true)}
                className="w-9 h-9 rounded-xl bg-white shadow-sm border border-border/50 flex items-center justify-center text-lg hover:shadow-md transition-shadow squish"
                title="Aide"
              >
                ❓
              </motion.button>
              <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('leaderboard')}
              className="w-9 h-9 rounded-xl bg-white shadow-sm border border-border/50 flex items-center justify-center text-lg hover:shadow-md transition-shadow squish"
            >
              🏆
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('shop')}
              className="w-9 h-9 rounded-xl bg-white shadow-sm border border-border/50 flex items-center justify-center text-lg hover:shadow-md transition-shadow squish"
            >
              🛒
            </motion.button>
            <motion.button
              whileHover={{ rotate: 90, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowSettings(true)}
              className="w-9 h-9 rounded-xl bg-white shadow-sm border border-border/50 flex items-center justify-center text-lg hover:shadow-md transition-shadow squish"
            >
              ⚙️
            </motion.button>
            </div>
          </div>
          {currentChild && (
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/80 shadow-sm">
                <span className="text-sm star-twinkle">⭐</span>
                <motion.span
                  key={currentChild.stars}
                  className="font-bold text-sm text-sun"
                  initial={{ scale: 1 }}
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 0.5 }}
                >
                  {currentChild.stars}
                </motion.span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/80 shadow-sm">
                <span className="text-sm">🪙</span>
                <motion.span
                  key={currentChild.coins}
                  className="font-bold text-sm text-orange"
                  initial={{ scale: 1 }}
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 0.5 }}
                >
                  {currentChild.coins}
                </motion.span>
              </div>
              {currentChild.streak > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="streak-fire"
                >
                  <span className="streak-flame text-lg">🔥</span>
                  <span className="font-bold text-sm text-coral">{currentChild.streak}j</span>
                </motion.div>
              )}
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-coral/10 shadow-sm">
                <span className="text-sm">⚡</span>
                <span className="font-bold text-sm text-coral">
                  {RANK_EMOJIS[Math.min(currentChild.level - 1, 20)]} Lv.{currentChild.level}
                </span>
              </div>
              <button
                onClick={() => navigate('child-dashboard')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white shadow-md hover:shadow-lg transition-shadow text-sm font-bold border-2 border-coral/20 hover:border-coral/40 squish"
              >
                <span className="text-xl">{getAvatarEmoji(currentChild.avatarSeed)}</span>
                <div className="hidden sm:flex flex-col items-start leading-tight">
                  <span>{currentChild.name}</span>
                  <LevelUpBar level={currentChild.level} xp={currentChild.xp} />
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* World Map */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Daily Login Bonus Modal */}
        <AnimatePresence>
        {showDailyBonus && currentChild && (
          <motion.div
            key="daily-bonus"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[95] flex items-center justify-center px-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowDailyBonus(false) }}
          >
            <motion.div
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              initial={{ scale: 0.5, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-xs w-full overflow-hidden"
            >
              <div className="bg-gradient-to-br from-sun/20 via-orange/20 to-coral/20 p-6 text-center">
                <motion.span
                  className="text-7xl block mb-3"
                  animate={{ y: [0, -10, 0], rotate: [-5, 5, -5] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  🎁
                </motion.span>
                <h2 className="text-2xl font-black mb-1 text-gradient-animate">Bonus Journalier !</h2>
                <p className="text-sm text-muted-foreground mb-4">Bienvenue {currentChild.name} ! Voici ta récompense du jour</p>
                <div className="flex justify-center gap-4 mb-5">
                  <div className="px-4 py-2 rounded-xl bg-sun/10 border border-sun/20">
                    <span className="text-2xl">⚡</span>
                    <div className="text-lg font-black text-sun">+20 XP</div>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-orange/10 border border-orange/20">
                    <span className="text-2xl">🪙</span>
                    <div className="text-lg font-black text-orange">+10</div>
                  </div>
                </div>
                <button
                  onClick={handleCollectDailyBonus}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sun to-orange text-white font-black text-lg shadow-lg hover:shadow-xl hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 squish cursor-pointer"
                >
                  ✨ Collecter !
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        </AnimatePresence>

        {/* Title */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-6"
        >
          <h1 className="text-3xl sm:text-4xl font-black mb-2">
            <span className="rainbow-text">Explore les mondes ! 🗺️</span>
          </h1>
          <p className="text-muted-foreground">
            Choisis un monde pour commencer ton aventure
          </p>
        </motion.div>

        {/* Daily Challenge */}
        {dailyChallenge && !loading && (
          <motion.div
            initial={{ x: -60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mb-8"
          >
            <div
              className="relative rounded-2xl p-5 shadow-xl overflow-hidden shimmer glass-card"
              style={{
                background: `linear-gradient(135deg, ${dailyChallenge.world.color}20, ${dailyChallenge.world.color}08)`,
                border: `2px solid ${dailyChallenge.world.color}30`,
              }}
            >
              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <motion.span
                    className="text-4xl sm:text-5xl float-badge-bob"
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    🎯
                  </motion.span>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-gradient-to-r from-coral to-pink text-white">
                        Défi du jour
                      </span>
                      <span className="text-xs text-muted-foreground">
                        +50% XP bonus
                      </span>
                    </div>
                    <h3 className="text-lg font-black" style={{ color: dailyChallenge.world.color }}>
                      {dailyChallenge.world.emoji} {dailyChallenge.activity.emoji} {dailyChallenge.activity.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      dans {dailyChallenge.world.name}
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleDailyChallenge}
                  className="px-6 py-3 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 glow-pulse gradient-animate squish"
                  style={{
                    background: `linear-gradient(135deg, ${dailyChallenge.world.color}, ${dailyChallenge.world.color}cc)`,
                  }}
                >
                  🚀 Jouer !
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* World Grid */}
        <div className="stagger-in grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {worlds.map((world, i) => {
            const isLocked = currentChild && world.unlockLevel > currentChild.level
            const progress = world.activityCount > 0
              ? Math.round((world.completedCount / world.activityCount) * 100)
              : 0
            const isComplete = progress === 100
            const isLastCard = i === worlds.length - 1

            return (
              <motion.div
                key={world.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.08, type: 'spring', stiffness: 200, damping: 15 }}
                className={`${!isLastCard ? 'path-connector' : ''}`}
              >
                <TiltCard color={world.color}>
                  <button
                    onClick={() => !isLocked && handleSelectWorld(world)}
                    disabled={isLocked}
                    className={`w-full text-left rounded-2xl p-5 shadow-lg transition-all duration-300 overflow-hidden relative ${
                      isLocked
                        ? 'locked-dramatic bg-gray-100 cursor-not-allowed'
                        : isComplete
                        ? 'bg-white hover:shadow-xl world-card-glow'
                        : 'bg-white hover:shadow-xl world-card-glow'
                    }`}
                    style={{
                      backgroundImage: !isLocked
                        ? `linear-gradient(135deg, ${world.color}15, ${world.color}05)`
                        : undefined,
                      perspective: '800px',
                    }}
                  >
                    {/* Dramatic lock overlay */}
                    {isLocked && (
                      <>
                        <div className="locked-fog" />
                        <div className="locked-icon">
                          <motion.span
                            className="text-5xl"
                            animate={{ scale: [1, 1.1, 1], rotate: [-5, 5, -5] }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                          >
                            🔒
                          </motion.span>
                        </div>
                      </>
                    )}

                    {/* Shine effect */}
                    {!isLocked && <div className="world-card-shine absolute inset-0 pointer-events-none" />}

                    <div className="relative z-10">
                      <div className="flex items-start gap-3 mb-2">
                        {/* Mini progress ring around emoji */}
                        <div className="relative shrink-0">
                          {!isLocked && progress > 0 ? (
                            <div className="relative flex items-center justify-center">
                              <ProgressRing progress={progress} size={52} strokeWidth={3} color={world.color} />
                              <span className="absolute text-xl">
                                {isComplete ? '🏆' : world.emoji}
                              </span>
                            </div>
                          ) : (
                            <div className="w-[52px] h-[52px] rounded-full flex items-center justify-center">
                              <span className="text-3xl">
                                {isLocked ? '' : world.emoji}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-1">
                            {isComplete && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="text-sm font-bold text-lime"
                              >
                                ✓
                              </motion.span>
                            )}
                            {progress > 0 && !isComplete && (
                              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
                                style={{ backgroundColor: `${world.color}20`, color: world.color }}
                              >
                                {progress}%
                              </div>
                            )}
                          </div>
                          <h3 className="text-lg font-black mb-0.5 truncate" style={{ color: isLocked ? '#999' : world.color }}>
                            {world.name}
                          </h3>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {world.description}
                          </p>
                        </div>
                      </div>

                      {/* Star rating */}
                      {!isLocked && (
                        <WorldStarRating progress={progress} />
                      )}

                      {/* Progress bar */}
                      <div className="w-full h-2.5 rounded-full bg-black/5 mb-2 mt-2 overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full shimmer-progress ${isComplete ? 'progress-glow' : ''}`}
                          style={{ backgroundColor: world.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{world.activityCount} activités</span>
                        {!isLocked && (
                          <motion.span
                            whileHover={{ scale: 1.15, x: 3 }}
                            className="font-bold"
                            style={{ color: world.color }}
                          >
                            {isComplete ? 'Rejouer →' : 'Jouer →'}
                          </motion.span>
                        )}
                        {isLocked && <span className="text-xs text-gray-400">Niveau {world.unlockLevel}</span>}
                      </div>
                    </div>
                  </button>
                </TiltCard>
              </motion.div>
            )
          })}
        </div>

        {/* Stats summary at bottom with animated counters */}
        {currentChild && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-10 bg-white rounded-2xl p-5 shadow-lg border border-border/50"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">📊</span>
              <h3 className="font-bold text-sm">Résumé de progression</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { emoji: '🌍', label: 'Mondes explorés', value: worlds.filter(w => w.completedCount > 0).length, total: worlds.length, color: '#4D96FF' },
                { emoji: '🎮', label: 'Activités complétées', value: worlds.reduce((s, w) => s + w.completedCount, 0), total: worlds.reduce((s, w) => s + w.activityCount, 0), color: '#6BCB77' },
                { emoji: '⭐', label: 'Total étoiles', value: currentChild.stars, total: null, color: '#FFD93D' },
                { emoji: '🏆', label: 'Rang', value: null, total: null, color: '#FF6B6B', display: `${RANK_EMOJIS[Math.min(currentChild.level - 1, 20)]} ${RANK_TITLES[Math.min(currentChild.level - 1, 20)]}` },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 1.3 + i * 0.1, type: 'spring' }}
                  whileHover={{ y: -3 }}
                  className="text-center p-3 rounded-xl border border-border/20 squish stat-card-colored"
                  style={{ backgroundColor: `${s.color}10`, ['--stat-color' as string]: s.color }}
                >
                  <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl" style={{ backgroundColor: s.color }} />
                  <span className="text-xl">{s.emoji}</span>
                  <div className="text-sm font-black" style={{ color: s.color }}>
                    {s.display || (s.total !== null ? <><AnimatedStatCounter target={s.value || 0} />/{s.total}</> : <AnimatedStatCounter target={s.value || 0} />)}
                  </div>
                  <div className="text-[10px] text-muted-foreground">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
