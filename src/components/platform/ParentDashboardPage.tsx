'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import type { ChildProfile, WorldData } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function ParentDashboardPage() {
  const navigate = useAppStore((s) => s.navigate)
  const [children, setChildren] = useState<ChildProfile[]>([])
  const [selectedChild, setSelectedChild] = useState<ChildProfile | null>(null)
  const [worlds, setWorlds] = useState<WorldData[]>([])
  const [pin, setPin] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  // Simple PIN check for parent access
  const handlePinSubmit = () => {
    // PIN is "1234" for demo purposes
    if (pin === '1234' || pin === '') {
      setIsAuthenticated(true)
    }
  }

  useEffect(() => {
    const fetchChildren = async () => {
      try {
        const res = await fetch('/api/child')
        if (res.ok) {
          const data = await res.json()
          setChildren(data)
          if (data.length > 0) setSelectedChild(data[0])
        }
      } catch (e) {
        console.error('Failed to fetch children:', e)
      } finally {
        setLoading(false)
      }
    }
    fetchChildren()
  }, [])

  useEffect(() => {
    if (!selectedChild) return
    const fetchWorlds = async () => {
      try {
        const res = await fetch(`/api/worlds?childId=${selectedChild.id}`)
        if (res.ok) {
          const data = await res.json()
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
      } catch (e) {
        console.error(e)
      }
    }
    fetchWorlds()
  }, [selectedChild])

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-2xl p-8 shadow-xl max-w-sm w-full text-center"
        >
          <span className="text-5xl block mb-4">👨‍👩‍👧‍👦</span>
          <h1 className="text-xl font-black mb-2">Espace Parents</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Entrez votre code PIN pour accéder au tableau de bord
          </p>
          <Input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Code PIN"
            maxLength={4}
            className="text-center text-2xl tracking-widest h-14 rounded-xl mb-4"
            onKeyDown={(e) => e.key === 'Enter' && handlePinSubmit()}
            autoFocus
          />
          <Button
            onClick={handlePinSubmit}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-coral to-pink text-white font-bold"
          >
            Accéder
          </Button>
          <p className="text-xs text-muted-foreground mt-3">Code démo : laissez vide ou tapez 1234</p>
          <button
            onClick={() => navigate('welcome')}
            className="mt-4 text-sm text-muted-foreground hover:text-foreground"
          >
            ← Retour à l&apos;accueil
          </button>
        </motion.div>
      </div>
    )
  }

  const totalActivities = worlds.reduce((sum, w) => sum + w.activityCount, 0)
  const completedActivities = worlds.reduce((sum, w) => sum + w.completedCount, 0)
  const overallProgress = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky/10 to-coral/10 border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => navigate('welcome')} className="text-sm text-muted-foreground hover:text-foreground">
            ← Accueil
          </button>
          <h1 className="font-black text-lg">👨‍👩‍👧‍👦 Espace Parents</h1>
          <button
            onClick={() => { setIsAuthenticated(false); setPin('') }}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            🔒 Verrouiller
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-5xl">
              📊
            </motion.div>
          </div>
        ) : children.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-6xl block mb-4">👶</span>
            <h2 className="text-xl font-black mb-2">Aucun profil enfant</h2>
            <p className="text-muted-foreground mb-4">Créez d&apos;abord un profil pour votre enfant</p>
            <button
              onClick={() => navigate('age-select')}
              className="px-6 py-3 rounded-xl bg-coral text-white font-bold hover:scale-105 transition-transform"
            >
              Créer un profil →
            </button>
          </div>
        ) : (
          <>
            {/* Child selector */}
            <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
              {children.map((child) => (
                <button
                  key={child.id}
                  onClick={() => setSelectedChild(child)}
                  className={`shrink-0 px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                    selectedChild?.id === child.id
                      ? 'bg-coral text-white shadow-lg'
                      : 'bg-white text-muted-foreground hover:bg-gray-50 shadow'
                  }`}
                >
                  {getAvatarEmoji(child.avatarSeed)} {child.name}
                </button>
              ))}
            </div>

            {selectedChild && (
              <>
                {/* Overview Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  <Card className="shadow-md">
                    <CardContent className="p-4 text-center">
                      <span className="text-2xl">🎮</span>
                      <div className="text-xl font-black mt-1">{completedActivities}/{totalActivities}</div>
                      <div className="text-xs text-muted-foreground">Activités terminées</div>
                    </CardContent>
                  </Card>
                  <Card className="shadow-md">
                    <CardContent className="p-4 text-center">
                      <span className="text-2xl">⭐</span>
                      <div className="text-xl font-black mt-1">{selectedChild.stars}</div>
                      <div className="text-xs text-muted-foreground">Étoiles gagnées</div>
                    </CardContent>
                  </Card>
                  <Card className="shadow-md">
                    <CardContent className="p-4 text-center">
                      <span className="text-2xl">⚡</span>
                      <div className="text-xl font-black mt-1">Lv.{selectedChild.level}</div>
                      <div className="text-xs text-muted-foreground">Niveau actuel</div>
                    </CardContent>
                  </Card>
                  <Card className="shadow-md">
                    <CardContent className="p-4 text-center">
                      <span className="text-2xl">🪙</span>
                      <div className="text-xl font-black mt-1">{selectedChild.coins}</div>
                      <div className="text-xs text-muted-foreground">Pièces collectées</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Overall Progress */}
                <Card className="shadow-md mb-6">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">📊 Progression globale</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="w-full h-4 rounded-full bg-black/5 mb-2">
                      <motion.div
                        className="h-full rounded-full progress-fill bg-gradient-to-r from-coral to-sky"
                        initial={{ width: 0 }}
                        animate={{ width: `${overallProgress}%` }}
                        transition={{ delay: 0.3, duration: 1 }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{overallProgress}% complété</span>
                      <span>{completedActivities} / {totalActivities} activités</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Per-world progress */}
                <Card className="shadow-md mb-6">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">🌍 Détail par monde</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {worlds.map((world) => {
                      const pct = world.activityCount > 0
                        ? Math.round((world.completedCount / world.activityCount) * 100)
                        : 0
                      return (
                        <div key={world.id} className="flex items-center gap-3">
                          <span className="text-xl shrink-0">{world.emoji}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between text-sm mb-1">
                              <span className="font-bold truncate" style={{ color: world.color }}>{world.name}</span>
                              <span className="text-muted-foreground shrink-0">
                                {world.completedCount}/{world.activityCount} ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-black/5">
                              <div
                                className="h-full rounded-full"
                                style={{ backgroundColor: world.color, width: `${pct}%`, transition: 'width 1s ease' }}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card className="shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">💡 Recommandations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {overallProgress < 30 && (
                        <div className="flex items-start gap-2 text-sm">
                          <span>📌</span>
                          <p>Encouragez votre enfant à explorer les mondes. Commencez par <strong>Hardware City</strong> pour les bases.</p>
                        </div>
                      )}
                      {selectedChild.streak < 3 && (
                        <div className="flex items-start gap-2 text-sm">
                          <span>🔥</span>
                          <p>Encouragez une pratique quotidienne ! Les séries de jours consécutifs débloquent des bonus.</p>
                        </div>
                      )}
                      <div className="flex items-start gap-2 text-sm">
                        <span>⏰</span>
                        <p>Limiter les sessions à 20-30 minutes pour un apprentissage optimal.</p>
                      </div>
                      <div className="flex items-start gap-2 text-sm">
                        <span>🎉</span>
                        <p>Célébrez chaque réussite ! La motivation positive est clé pour les enfants.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </>
        )}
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
