'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import type { WorldData, AchievementData } from '@/types'

export function ChildDashboardPage() {
  const navigate = useAppStore((s) => s.navigate)
  const currentChild = useAppStore((s) => s.currentChild)
  const worlds = useAppStore((s) => s.worlds)
  const setWorlds = useAppStore((s) => s.setWorlds)
  const [achievements, setAchievements] = useState<AchievementData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentChild) return
    const fetchData = async () => {
      setLoading(true)
      try {
        const [worldsRes, achRes] = await Promise.all([
          fetch(`/api/worlds?childId=${currentChild.id}`),
          fetch(`/api/achievements?childId=${currentChild.id}`),
        ])
        if (worldsRes.ok) {
          const data = await worldsRes.json()
          setWorlds(data.map((w: any) => ({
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
            activityCount: w.totalActivities || 0,
            completedCount: w.completedActivities || 0,
          })))
        }
        if (achRes.ok) {
          const data = await achRes.json()
          setAchievements(data.map((a: any) => ({
            id: a.id,
            name: a.name,
            description: a.description,
            emoji: a.emoji,
            unlocked: !!a.unlockedAt,
            unlockedAt: a.unlockedAt,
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

  // Calculate XP progress to next level
  const xpForNextLevel = getNextLevelXP(currentChild.level)
  const xpProgress = xpForNextLevel > 0 ? Math.min((currentChild.xp / xpForNextLevel) * 100, 100) : 100

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-coral/10 via-sky/10 to-lime/10 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => navigate('world-map')} className="text-sm text-muted-foreground hover:text-foreground">
            ← Monde
          </button>
          <h1 className="font-black text-lg gradient-text">Mon Profil</h1>
          <button onClick={() => navigate('world-map')} className="text-sm font-bold text-coral">
            🗺️ Jouer
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-2xl p-6 shadow-xl mb-6"
        >
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-coral to-pink flex items-center justify-center shadow-xl">
                <span className="text-5xl">{avatarEmoji}</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-sun to-orange flex items-center justify-center text-xs font-black text-white shadow-md">
                {currentChild.level}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-black">{currentChild.name}</h2>
              <p className="text-muted-foreground text-sm">{currentChild.age} ans • Explorateur Numérique</p>

              {/* Level progress */}
              <div className="mt-3 max-w-xs mx-auto sm:mx-0">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Niveau {currentChild.level}</span>
                  <span>{currentChild.xp} / {xpForNextLevel} XP</span>
                </div>
                <div className="w-full h-3 rounded-full bg-black/5">
                  <motion.div
                    className="h-full rounded-full progress-fill bg-gradient-to-r from-coral to-orange"
                    initial={{ width: 0 }}
                    animate={{ width: `${xpProgress}%` }}
                    transition={{ delay: 0.3, duration: 1 }}
                  />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="flex sm:flex-col gap-4 sm:gap-3">
              <div className="text-center">
                <div className="text-2xl font-black text-sun">⭐ {currentChild.stars}</div>
                <div className="text-[10px] text-muted-foreground">Étoiles</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-orange">🪙 {currentChild.coins}</div>
                <div className="text-[10px] text-muted-foreground">Pièces</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black text-coral">🔥 {currentChild.streak}</div>
                <div className="text-[10px] text-muted-foreground">Série</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { emoji: '🌍', label: 'Mondes visités', value: worlds.filter(w => w.completedCount > 0).length, total: worlds.length },
            { emoji: '🎮', label: 'Activités', value: completedActivities, total: totalActivities },
            { emoji: '🏆', label: 'Succès', value: unlockedAchievements.length, total: achievements.length },
            { emoji: '⚡', label: 'XP Total', value: currentChild.xp, total: null },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="bg-white rounded-xl p-4 shadow-md text-center"
            >
              <span className="text-2xl">{stat.emoji}</span>
              <div className="text-xl font-black mt-1">
                {stat.value}{stat.total ? <span className="text-sm text-muted-foreground font-normal">/{stat.total}</span> : ''}
              </div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Achievements */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mb-6"
        >
          <h3 className="font-black text-lg mb-3 flex items-center gap-2">
            🏆 Succès
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {achievements.map((ach, i) => (
              <motion.div
                key={ach.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.7 + i * 0.05 }}
                className={`rounded-xl p-3 text-center shadow-sm transition-all ${
                  ach.unlocked
                    ? 'bg-gradient-to-br from-sun/20 to-orange/20 border border-sun/30'
                    : 'bg-gray-50 opacity-40'
                }`}
              >
                <span className={`text-2xl block mb-1 ${ach.unlocked ? 'sparkle' : ''}`}>
                  {ach.unlocked ? ach.emoji : '🔒'}
                </span>
                <div className="text-xs font-bold truncate">{ach.name}</div>
                <div className="text-[9px] text-muted-foreground line-clamp-1">{ach.description}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* World Progress */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <h3 className="font-black text-lg mb-3">📊 Progression par monde</h3>
          <div className="space-y-3">
            {worlds.map((world, i) => {
              const pct = world.activityCount > 0 ? Math.round((world.completedCount / world.activityCount) * 100) : 0
              return (
                <motion.div
                  key={world.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.9 + i * 0.05 }}
                  className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3"
                >
                  <span className="text-2xl">{world.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-bold truncate" style={{ color: world.color }}>{world.name}</span>
                      <span className="text-muted-foreground shrink-0">{world.completedCount}/{world.activityCount}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-black/5">
                      <div
                        className="h-full rounded-full progress-fill"
                        style={{ backgroundColor: world.color, width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Logout */}
        <div className="text-center mt-8 mb-4">
          <button
            onClick={() => { useAppStore.getState().resetApp() }}
            className="text-sm text-muted-foreground hover:text-destructive transition-colors"
          >
            🔄 Changer de profil
          </button>
        </div>
      </div>
    </div>
  )
}

function getAvatarEmoji(seed: string): string {
  const map: Record<string, string> = {
    astronaut: '👨‍🚀', robot: '🤖', ninja: '🥷', wizard: '🧙',
    princess: '👸', pirate: '🏴‍☠️', scientist: '🧑‍🔬', dragon: '🐉',
    unicorn: '🦄', superhero: '🦸', cat: '🐱', alien: '👽', default: '🎮',
  }
  return map[seed] || '🎮'
}

function getNextLevelXP(level: number): number {
  const thresholds = [0, 50, 120, 220, 350, 520, 730, 1000, 1350, 1800, 2400, 3200, 4200, 5500, 7000, 9000, 11500, 14500, 18500, 24000]
  return thresholds[level] || (level * level * 50)
}
