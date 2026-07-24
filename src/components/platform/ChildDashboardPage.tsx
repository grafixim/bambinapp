'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import type { WorldData, AchievementData } from '@/types'

interface RecentActivity {
  activityId: string
  activityName: string
  activityEmoji: string
  score: number
  starsEarned: number
  updatedAt: string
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

  const titles = ['Débutant', 'Débutant', 'Débutant', 'Explorateur', 'Explorateur', 'Explorateur', 'Aventurier', 'Aventurier', 'Aventurier', 'Expert', 'Expert', 'Expert', 'Maître', 'Maître', 'Maître', 'Champion', 'Champion', 'Champion', 'Légende', 'Légende', 'Légende']
  const rankEmojis = ['🌱', '🌱', '🌱', '🪴', '🪴', '🪴', '🌿', '🌿', '🌿', '🌳', '🌳', '🌳', '⭐', '⭐', '⭐', '🌟', '🌟', '🌟', '👑', '👑', '👑']
  const rankColors = ['#6BCB77', '#6BCB77', '#6BCB77', '#4D96FF', '#4D96FF', '#4D96FF', '#FF9A3C', '#FF9A3C', '#FF9A3C', '#9B59B6', '#9B59B6', '#9B59B6', '#FFD93D', '#FFD93D', '#FFD93D', '#FF6B6B', '#FF6B6B', '#FF6B6B', '#FF85A1', '#FF85A1', '#FF85A1']

  const title = titles[Math.min(currentChild.level - 1, 20)]
  const rankEmoji = rankEmojis[Math.min(currentChild.level - 1, 20)]
  const rankColor = rankColors[Math.min(currentChild.level - 1, 20)]

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center animated-bg">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-6xl mb-4">{avatarEmoji}</motion.div>
        <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-muted-foreground font-medium">Chargement du profil...</motion.p>
      </div>
    )
  }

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
          className="bg-white rounded-2xl p-6 shadow-xl mb-6 relative overflow-hidden"
        >
          {/* Decorative gradient */}
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10" style={{ background: `radial-gradient(circle, ${rankColor}, transparent)`, transform: 'translate(30%, -30%)' }} />

          <div className="relative flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar with animated border */}
            <div className="relative">
              <div className="w-28 h-28 rounded-full flex items-center justify-center shadow-xl p-1 gradient-animate" style={{ background: `linear-gradient(135deg, ${rankColor}, #FF6B6B, ${rankColor})` }}>
                <div className="w-full h-full rounded-full bg-gradient-to-br from-coral to-pink flex items-center justify-center">
                  <span className="text-5xl">{avatarEmoji}</span>
                </div>
              </div>
              {/* Level badge */}
              <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-gradient-to-br from-sun to-orange flex items-center justify-center text-sm font-black text-white shadow-md glowing-badge">
                {currentChild.level}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                <h2 className="text-2xl font-black">{currentChild.name}</h2>
                <span className="text-xl floating-badge">{rankEmoji}</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white" style={{ backgroundColor: rankColor }}>
                  {title}
                </span>
                <span className="text-xs text-muted-foreground">{currentChild.age} ans</span>
              </div>

              {/* Level progress */}
              <div className="max-w-xs mx-auto sm:mx-0">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span className="font-bold" style={{ color: rankColor }}>Niveau {currentChild.level}</span>
                  <span>{currentChild.xp} / {xpForNextLevel} XP</span>
                </div>
                <div className="w-full h-3.5 rounded-full bg-black/5 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full shimmer"
                    style={{ background: `linear-gradient(90deg, ${rankColor}, ${rankColor}cc)` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${xpProgress}%` }}
                    transition={{ delay: 0.3, duration: 1.2 }}
                  />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="flex sm:flex-col gap-4 sm:gap-3">
              {[
                { emoji: '⭐', value: currentChild.stars, label: 'Étoiles', color: '#FFD93D' },
                { emoji: '🪙', value: currentChild.coins, label: 'Pièces', color: '#FF9A3C' },
                { emoji: '🔥', value: currentChild.streak, label: 'Série', color: '#FF6B6B' },
              ].map((s) => (
                <motion.div
                  key={s.label}
                  whileHover={{ scale: 1.1 }}
                  className="text-center"
                >
                  <div className="text-2xl font-black" style={{ color: s.color }}>{s.emoji} {s.value}</div>
                  <div className="text-[10px] text-muted-foreground">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { emoji: '🌍', label: 'Mondes visités', value: worlds.filter(w => w.completedCount > 0).length, total: worlds.length, color: '#4D96FF' },
            { emoji: '🎮', label: 'Activités', value: completedActivities, total: totalActivities, color: '#6BCB77' },
            { emoji: '🏆', label: 'Succès', value: unlockedAchievements.length, total: achievements.length, color: '#FFD93D' },
            { emoji: '⚡', label: 'XP Total', value: currentChild.xp, total: null, color: '#FF6B6B' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.1, type: 'spring' }}
              whileHover={{ y: -4, shadow: 'lg' }}
              className="rounded-xl p-4 shadow-md text-center border border-border/30"
              style={{ background: `linear-gradient(135deg, ${stat.color}10, ${stat.color}05)` }}
            >
              <span className="text-2xl">{stat.emoji}</span>
              <div className="text-xl font-black mt-1" style={{ color: stat.color }}>
                {stat.value}{stat.total ? <span className="text-sm text-muted-foreground font-normal">/{stat.total}</span> : ''}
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
                  className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3 border border-border/30"
                >
                  {/* Timeline dot */}
                  <div className="flex flex-col items-center gap-0.5">
                    <div className="w-3 h-3 rounded-full bg-coral shadow-sm" />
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
                    <div className="text-sm font-black text-coral">{activity.score}%</div>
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

        {/* Achievements */}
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
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {achievements.map((ach, i) => (
              <motion.div
                key={ach.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.9 + i * 0.04 }}
                whileHover={{ scale: 1.05, y: -4 }}
                className={`rounded-xl p-3 text-center shadow-sm transition-all cursor-default ${
                  ach.unlocked
                    ? 'bg-gradient-to-br from-sun/20 to-orange/20 border-2 border-sun/30'
                    : 'bg-gray-50 opacity-40 border border-gray-200'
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
          transition={{ delay: 1 }}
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
                  transition={{ delay: 1.1 + i * 0.05 }}
                  className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3 border border-border/30 hover:shadow-md transition-shadow"
                >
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
                    <div className="w-full h-2 rounded-full bg-black/5 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full progress-fill ${pct === 100 ? 'glowing-badge' : ''}`}
                        style={{ backgroundColor: world.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 1.2 + i * 0.05, duration: 0.8 }}
                      />
                    </div>
                  </div>
                  {pct === 100 && <span className="text-lime text-lg shrink-0">✅</span>}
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
