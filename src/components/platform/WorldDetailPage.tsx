'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import type { ActivityData } from '@/types'
import { Button } from '@/components/ui/button'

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
    const fetchActivities = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/worlds/${currentWorld.slug}${currentChild ? `?childId=${currentChild.id}` : ''}`)
        if (res.ok) {
          const data = await res.json()
          const activities: ActivityData[] = (data.activities || data || []).map((a: any) => ({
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
            bestScore: a.progress?.bestScore || 0,
            bestStars: a.progress?.bestStars || 0,
            completed: a.progress?.completed || false,
            attempts: a.progress?.attempts || 0,
          }))
          setCurrentActivities(activities)
        }
      } catch (e) {
        console.error('Failed to fetch activities:', e)
      } finally {
        setLoading(false)
      }
    }
    fetchActivities()
  }, [currentWorld, currentChild, setCurrentActivities])

  const handlePlay = (activity: ActivityData) => {
    setCurrentActivity(activity)
    navigate('play-game')
  }

  if (!currentWorld) {
    navigate('world-map')
    return null
  }

  const color = currentWorld.color

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="text-6xl"
        >
          {currentWorld.emoji}
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div
        className="border-b border-border sticky top-0 z-10 backdrop-blur-sm glass-card"
        style={{ background: `linear-gradient(90deg, ${color}15, ${color}05)` }}
      >
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => navigate('world-map')}
            className="flex items-center gap-1 text-sm font-bold hover:opacity-80 transition-opacity"
            style={{ color }}
          >
            ← Monde
          </button>
          <div className="flex items-center gap-2 flex-1">
            <span className="text-2xl">{currentWorld.emoji}</span>
            <div>
              <h2 className="font-black text-lg" style={{ color }}>{currentWorld.name}</h2>
              <p className="text-xs text-muted-foreground hidden sm:block">{currentWorld.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Activities */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.h1
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-2xl font-black mb-6 text-center"
        >
          🎯 Choisis ton activité
        </motion.h1>

        <div className="stagger-in space-y-4">
          {currentActivities.map((activity, i) => (
            <motion.div
              key={activity.id}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 + i * 0.08 }}
            >
              <button
                onClick={() => handlePlay(activity)}
                className="w-full text-left game-card bg-white rounded-xl p-4 sm:p-5 shadow-md border border-border/50 flex items-center gap-4 hover:shadow-xl"
              >
                {/* Activity icon */}
                <div
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center text-3xl shrink-0 shadow-inner"
                  style={{ backgroundColor: `${color}15` }}
                >
                  {activity.emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-black text-sm sm:text-base truncate">{activity.name}</h3>
                    <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"
                      style={{ backgroundColor: `${color}20`, color }}
                    >
                      {activity.type}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">{activity.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span>⭐ +{activity.xpReward} XP</span>
                    <span>🪙 +{activity.coinsReward}</span>
                    <span>📊 Niv.{activity.difficulty}</span>
                  </div>
                </div>

                {/* Stars & Status */}
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {activity.completed ? (
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <span key={s} className={s <= activity.bestStars ? 'star-filled text-lg' : 'star-empty text-lg'}>
                          ★
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <span key={s} className="star-empty text-lg">★</span>
                      ))}
                    </div>
                  )}
                  {activity.attempts > 0 && (
                    <span className="text-[10px] text-muted-foreground">{activity.bestScore}%</span>
                  )}
                  <span
                    className="text-sm font-bold mt-1"
                    style={{ color }}
                  >
                    {activity.attempts > 0 ? 'Rejouer →' : 'Jouer →'}
                  </span>
                </div>
              </button>
            </motion.div>
          ))}
        </div>

        {currentActivities.length === 0 && (
          <div className="text-center py-16">
            <span className="text-6xl mb-4 block">🏗️</span>
            <p className="text-muted-foreground">Ce monde est en construction...</p>
            <p className="text-sm text-muted-foreground mt-1">Reviens bientôt pour de nouvelles activités !</p>
          </div>
        )}
      </div>
    </div>
  )
}
