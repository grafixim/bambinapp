'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import type { WorldData } from '@/types'
import { Button } from '@/components/ui/button'

export function WorldMapPage() {
  const navigate = useAppStore((s) => s.navigate)
  const currentChild = useAppStore((s) => s.currentChild)
  const setCurrentWorld = useAppStore((s) => s.setCurrentWorld)
  const setWorlds = useAppStore((s) => s.setWorlds)
  const worlds = useAppStore((s) => s.worlds)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWorlds = async () => {
      try {
        const res = await fetch(`/api/worlds${currentChild ? `?childId=${currentChild.id}` : ''}`)
        if (res.ok) {
          const data: WorldData[] = await res.json()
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
            activityCount: w.totalActivities || w._count?.activities || 0,
            completedCount: w.completedActivities || 0,
          })))
        }
      } catch (e) {
        console.error('Failed to fetch worlds:', e)
      } finally {
        setLoading(false)
      }
    }
    fetchWorlds()
  }, [currentChild, setWorlds])

  const handleSelectWorld = (world: WorldData) => {
    setCurrentWorld(world)
    navigate('world-detail')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="text-6xl"
        >
          🌍
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative">
      {/* Header */}
      <div className="bg-gradient-to-r from-coral/10 via-sky/10 to-lime/10 border-b border-border sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('welcome')}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Accueil
            </button>
          </div>
          {currentChild && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">⭐</span>
                <span className="font-bold text-sun">{currentChild.stars}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg">🪙</span>
                <span className="font-bold text-orange">{currentChild.coins}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg">⚡</span>
                <span className="font-bold text-coral">Lv.{currentChild.level}</span>
              </div>
              <button
                onClick={() => navigate('child-dashboard')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white shadow-md hover:shadow-lg transition-shadow text-sm font-bold"
              >
                <span className="text-xl">{getAvatarEmoji(currentChild.avatarSeed)}</span>
                <span className="hidden sm:inline">{currentChild.name}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* World Map */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-black mb-2">
            <span className="gradient-text">Explore les mondes ! 🗺️</span>
          </h1>
          <p className="text-muted-foreground">
            Choisis un monde pour commencer ton aventure
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {worlds.map((world, i) => {
            const isLocked = currentChild && world.unlockLevel > currentChild.level
            const progress = world.activityCount > 0
              ? Math.round((world.completedCount / world.activityCount) * 100)
              : 0

            return (
              <motion.div
                key={world.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.1, type: 'spring', stiffness: 200, damping: 15 }}
              >
                <button
                  onClick={() => !isLocked && handleSelectWorld(world)}
                  disabled={isLocked}
                  className={`w-full text-left game-card rounded-2xl p-5 shadow-lg transition-all duration-300 ${
                    isLocked
                      ? 'bg-gray-100 opacity-60 cursor-not-allowed'
                      : 'bg-white hover:shadow-xl world-card-shine'
                  } border border-border/50`}
                  style={{
                    backgroundImage: !isLocked
                      ? `linear-gradient(135deg, ${world.color}15, ${world.color}05)`
                      : undefined,
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <motion.div
                      className="text-4xl"
                      animate={!isLocked ? { y: [0, -5, 0] } : {}}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    >
                      {isLocked ? '🔒' : world.emoji}
                    </motion.div>
                    {progress > 0 && (
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
                        style={{ backgroundColor: `${world.color}20`, color: world.color }}
                      >
                        {progress}%
                      </div>
                    )}
                  </div>

                  <h3 className="text-lg font-black mb-1" style={{ color: world.color }}>
                    {world.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                    {world.description}
                  </p>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-black/5 mb-2">
                    <motion.div
                      className="h-full rounded-full progress-fill"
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
                        whileHover={{ scale: 1.2 }}
                        className="font-bold"
                        style={{ color: world.color }}
                      >
                        Jouer →
                      </motion.span>
                    )}
                    {isLocked && <span className="text-xs">🔒 Niveau {world.unlockLevel}</span>}
                  </div>
                </button>
              </motion.div>
            )
          })}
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
