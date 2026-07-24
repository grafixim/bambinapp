'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import type { ChildProfile, WorldData } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, RadialBarChart, RadialBar
} from 'recharts'


interface ActivityHistoryData {
  dates: string[]
  activityCounts: number[]
  xpPerDay: number[]
  topicsPerDay: string[][]
}

interface ChildStats {
  totalGamesPlayed: number
  averageScore: number
  totalTimeMinutes: number
  totalTimeFormatted: string
  mostPlayedWorld: { name: string; emoji: string; count: number }
  currentStreak: number
  longestStreak: number
  achievementsUnlocked: number
  totalAchievements: number
  averageStars: number
  totalActivities: number
  completedActivities: number
  totalXP: number
  totalStars: number
  totalCoins: number
  level: number
}

function getAvatarEmoji(seed: string): string {
  const map: Record<string, string> = {
    astronaut: '👨‍🚀', robot: '🤖', ninja: '🥷', wizard: '🧙',
    princess: '👸', pirate: '🏴‍☠️', scientist: '🧑‍🔬', dragon: '🐉',
    unicorn: '🦄', superhero: '🦸', cat: '🐱', alien: '👽', default: '🎮',
  }
  return map[seed] || '🎮'
}

// Custom Tooltip for charts
function ChartTooltip({ active, payload, label, items }: {
  active?: boolean; payload?: Array<{ value: number; payload?: Record<string, unknown> }>; label?: string; items?: string[]
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white rounded-lg shadow-xl p-3 text-xs border border-border/50">
      <p className="font-bold text-sm mb-1">{label}</p>
      {items?.map((item, i) => (
        <p key={i} className="text-muted-foreground">{item}: {payload[i]?.value ?? 0}</p>
      ))}
    </div>
  )
}

export function ParentDashboardPage() {
  const navigate = useAppStore((s) => s.navigate)
  const [children, setChildren] = useState<ChildProfile[]>([])
  const [selectedChild, setSelectedChild] = useState<ChildProfile | null>(null)
  const [worlds, setWorlds] = useState<WorldData[]>([])
  const [_pin, setPin] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activityHistory, setActivityHistory] = useState<ActivityHistoryData | null>(null)
  const [childStats, setChildStats] = useState<ChildStats | null>(null)
  const [pinError, setPinError] = useState(false)
  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', ''])

  const handlePinChange = useCallback((index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1)
    const newDigits = [...pinDigits]
    newDigits[index] = value
    setPinDigits(newDigits)
    setPin(newDigits.join(''))
    setPinError(false)

    // Auto-focus next input
    if (value && index < 3) {
      const next = document.getElementById(`pin-${index + 1}`)
      next?.focus()
    }

    // Auto-submit when all 4 digits filled
    if (newDigits.every(d => d !== '') && index === 3) {
      const fullPin = newDigits.join('')
      if (fullPin === '1234' || fullPin === '') {
        setIsAuthenticated(true)
      } else {
        setPinError(true)
        setPinDigits(['', '', '', ''])
        setTimeout(() => document.getElementById('pin-0')?.focus(), 100)
      }
    }
  }, [pinDigits])

  const handlePinKeyDown = useCallback((index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      const prev = document.getElementById(`pin-${index - 1}`)
      prev?.focus()
    }
    if (e.key === 'Enter') {
      const fullPin = pinDigits.join('')
      if (fullPin === '1234' || fullPin === '') {
        setIsAuthenticated(true)
      } else {
        setPinError(true)
        setPinDigits(['', '', '', ''])
      }
    }
  }, [pinDigits])

  const handlePinSubmit = () => {
    const fullPin = pinDigits.join('')
    if (fullPin === '1234' || fullPin === '') {
      setIsAuthenticated(true)
    } else {
      setPinError(true)
      setPinDigits(['', '', '', ''])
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
      } catch (err) { console.error('Failed to fetch children:', err) }
      finally { setLoading(false) }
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
          setWorlds(data.map((w: Record<string, unknown>) => ({
            id: w.id as string, name: w.name as string, slug: w.slug as string,
            description: w.description as string, emoji: w.emoji as string,
            color: w.color as string, minAge: w.minAge as number, maxAge: w.maxAge as number,
            orderIndex: w.orderIndex as number, unlockLevel: w.unlockLevel as number,
            activityCount: (w.totalActivities as number) || 0,
            completedCount: (w.completedActivities as number) || 0,
          })))
        }
      } catch (err) { console.error(err) }
    }
    fetchWorlds()
  }, [selectedChild])

  // Fetch activity history
  useEffect(() => {
    if (!selectedChild || !isAuthenticated) return
    const fetchHistory = async () => {
      try {
        const res = await fetch(`/api/activity-history?childId=${selectedChild.id}`)
        if (res.ok) {
          const data = await res.json()
          setActivityHistory(data)
        }
      } catch (err) { console.error('Failed to fetch activity history:', err) }
    }
    fetchHistory()
  }, [selectedChild, isAuthenticated])

  // Fetch child stats
  useEffect(() => {
    if (!selectedChild || !isAuthenticated) return
    const fetchStats = async () => {
      try {
        const res = await fetch(`/api/child/${selectedChild.id}/stats`)
        if (res.ok) {
          const data = await res.json()
          setChildStats(data)
        }
      } catch (err) { console.error('Failed to fetch child stats:', err) }
    }
    fetchStats()
  }, [selectedChild, isAuthenticated])

  // PIN Gate with animated lock
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 animated-bg">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {['💻', '🔐', '📊', '👨‍👩‍👧‍👦', '🎓', '⭐', '🛡️'].map((e, i) => (
            <div key={i} className="float-element absolute text-2xl opacity-15"
              style={{ left: `${10 + i * 12}%`, top: `${15 + (i * 11) % 80}%`, animationDelay: `${i * 0.7}s` }}>
              {e}
            </div>
          ))}
        </div>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative z-10 bg-white rounded-2xl p-8 shadow-2xl max-w-sm w-full text-center border-2 border-sky/20"
        >
          {/* Animated Lock Icon */}
          <motion.div
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-sky/10 to-coral/10 mb-4"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.span
              className="text-5xl"
              animate={{ rotateY: [0, 10, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              {pinError ? '🔴' : '🔐'}
            </motion.span>
          </motion.div>

          <h1 className="text-2xl font-black mb-2 bg-gradient-to-r from-sky to-coral bg-clip-text text-transparent">
            Espace Parents
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Entrez votre code PIN à 4 chiffres
          </p>

          {/* PIN Digit Inputs */}
          <div className="flex justify-center gap-3 mb-4">
            {pinDigits.map((digit, i) => (
              <motion.div
                key={i}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Input
                  id={`pin-${i}`}
                  type="password"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinChange(i, e.target.value)}
                  onKeyDown={(e) => handlePinKeyDown(i, e)}
                  autoFocus={i === 0}
                  className={`w-14 h-16 text-center text-2xl font-black rounded-xl border-2 transition-all ${
                    pinError
                      ? 'border-red-400 bg-red-50 animate-[shake_0.5s_ease-in-out]'
                      : digit
                        ? 'border-sky bg-sky/5 shadow-md'
                        : 'border-sky/30 focus:border-sky focus:ring-2 focus:ring-sky/30'
                  }`}
                />
              </motion.div>
            ))}
          </div>

          <AnimatePresence>
            {pinError && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-red-500 text-sm mb-3 font-medium"
              >
                Code PIN incorrect. Réessayez.
              </motion.p>
            )}
          </AnimatePresence>

          <Button
            onClick={handlePinSubmit}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky to-coral text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all active:scale-95"
          >
            🔓 Accéder
          </Button>

          <p className="text-xs text-muted-foreground mt-3">
            Code démo : laissez vide ou tapez <strong>1234</strong>
          </p>

          <button
            onClick={() => navigate('welcome')}
            className="mt-5 text-sm text-muted-foreground hover:text-foreground transition-colors underline"
          >
            ← Retour à l&apos;accueil
          </button>
        </motion.div>
      </div>
    )
  }

  const totalActivities = worlds.reduce((s, w) => s + w.activityCount, 0)
  const completedActivities = worlds.reduce((s, w) => s + w.completedCount, 0)
  const overallProgress = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0

  // --- Chart Data ---

  // Bar chart: activities per world
  const chartData = worlds.map((w) => ({
    name: w.emoji + ' ' + w.name,
    completed: w.completedCount,
    total: w.activityCount,
    pct: w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0,
    fill: w.color,
  }))

  // Skills horizontal bar chart
  const skillsData = [
    { subject: 'Matériel', emoji: '🖥️', pct: getWorldPct(worlds, 'hardware-city') },
    { subject: 'Internet', emoji: '🌐', pct: getWorldPct(worlds, 'internet-galaxy') },
    { subject: 'Code', emoji: '💻', pct: getWorldPct(worlds, 'code-island') },
    { subject: 'Cyber', emoji: '🛡️', pct: getWorldPct(worlds, 'cyber-academy') },
    { subject: 'IA', emoji: '🤖', pct: getWorldPct(worlds, 'ai-lab') },
    { subject: 'Robotique', emoji: '⚙️', pct: getWorldPct(worlds, 'robot-factory') },
    { subject: 'Création', emoji: '🎨', pct: getWorldPct(worlds, 'creator-studio') },
  ]

  // Global progress pie
  const pieData = [
    { name: 'Terminé', value: completedActivities, fill: '#6BCB77' },
    { name: 'En cours', value: Math.max(0, totalActivities - completedActivities), fill: '#FFD93D' },
  ]

  // Topics studied donut chart
  const topicsData = worlds
    .filter((w) => w.completedCount > 0)
    .map((w) => ({
      name: w.emoji + ' ' + w.name,
      value: w.completedCount,
      fill: w.color,
    }))
  if (topicsData.length === 0) {
    topicsData.push({ name: 'Aucune activité', value: 1, fill: '#E0E0E0' })
  }

  // XP trend line chart (30 days) from API
  const xpTrendData = activityHistory
    ? activityHistory.dates.map((date, i) => ({
        date,
        xp: activityHistory.xpPerDay[i],
        cumulXP: activityHistory.xpPerDay.slice(0, i + 1).reduce((a, b) => a + b, 0),
      }))
    : []

  // Average score gauge data
  const avgScore = childStats?.averageStars ?? 0
  const gaugeData = [
    { name: 'Score', value: avgScore, fill: avgScore >= 2.5 ? '#6BCB77' : avgScore >= 1.5 ? '#FFD93D' : '#FF6B6B' },
  ]
  const gaugeBackground = [{ name: 'bg', value: 3, fill: '#F0F0F0' }]

  // Weekly activity data from API (last 7 days)
  const weeklyData = activityHistory
    ? activityHistory.dates.slice(-7).map((date, i) => {
        const idx = activityHistory.dates.length - 7 + i
        return {
          day: date,
          value: activityHistory.activityCounts[idx],
        }
      })
    : []

  // Recommendations based on progress
  const recommendations = getRecommendations(worlds, selectedChild, childStats, overallProgress)

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-sky/5 print:bg-white">
      {/* Header - hidden in print */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-border shadow-sm print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => navigate('welcome')} className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            ← Accueil
          </button>
          <div className="flex items-center gap-2">
            <span className="text-lg">👨‍👩‍👧‍👦</span>
            <h1 className="font-black text-lg bg-gradient-to-r from-sky to-coral bg-clip-text text-transparent">Espace Parents</h1>
          </div>
          <button onClick={() => { setIsAuthenticated(false); setPin(''); setPinDigits(['', '', '', '']) }} className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            🔒 Verrouiller
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-5xl">📊</motion.div>
          </div>
        ) : children.length === 0 ? (
          <div className="text-center py-20">
            <motion.span className="text-6xl block mb-4" animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>👶</motion.span>
            <h2 className="text-xl font-black mb-2">Aucun profil enfant</h2>
            <p className="text-muted-foreground mb-4">Créez d&apos;abord un profil pour votre enfant</p>
            <button onClick={() => navigate('age-select')} className="px-6 py-3 rounded-xl bg-gradient-to-r from-coral to-pink text-white font-bold hover:scale-105 transition-transform print:hidden">
              Créer un profil →
            </button>
          </div>
        ) : (
          <>
            {/* Child selector - hidden in print */}
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex gap-3 mb-6 overflow-x-auto pb-2 print:hidden">
              {children.map((child, i) => (
                <motion.button
                  key={child.id}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedChild(child)}
                  className={`shrink-0 px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
                    selectedChild?.id === child.id
                      ? 'bg-gradient-to-r from-coral to-pink text-white shadow-lg ring-2 ring-coral/30'
                      : 'bg-white text-muted-foreground hover:bg-white/80'
                  }`}
                >
                  <span className="text-xl">{getAvatarEmoji(child.avatarSeed)}</span>
                  <span className="ml-1">{child.name}</span>
                  <span className="text-xs text-muted-foreground ml-1">({child.age} ans)</span>
                </motion.button>
              ))}
            </motion.div>

            {selectedChild && (
              <>
                {/* Profile Banner */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-coral/10 via-pink/10 to-sky/10 rounded-2xl p-5 mb-6 shadow-md border border-white/50 print:shadow-none print:border print:border-gray-300">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-coral to-pink flex items-center justify-center shadow-lg print:shadow-none">
                      <span className="text-3xl">{getAvatarEmoji(selectedChild.avatarSeed)}</span>
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-black print:text-lg">{selectedChild.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {selectedChild.age} ans • Niveau {childStats?.level ?? selectedChild.level} • {childStats?.totalXP ?? selectedChild.xp} XP
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <div className="text-center">
                        <span className="text-lg">⭐</span>
                        <div className="text-sm font-black">{childStats?.totalStars ?? selectedChild.stars}</div>
                        <div className="text-[10px] text-muted-foreground">Étoiles</div>
                      </div>
                      <div className="text-center">
                        <span className="text-lg">🪙</span>
                        <div className="text-sm font-black">{childStats?.totalCoins ?? selectedChild.coins}</div>
                        <div className="text-[10px] text-muted-foreground">Pièces</div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  {[
                    { emoji: '🎮', label: 'Parties jouées', value: childStats?.totalGamesPlayed ?? 0, color: '#4D96FF' },
                    { emoji: '⭐', label: 'Score moyen', value: `${avgScore}/3`, color: '#FFD93D' },
                    { emoji: '⏱️', label: 'Temps estimé', value: childStats?.totalTimeFormatted ?? '0min', color: '#FF6B6B' },
                    { emoji: '🏆', label: 'Succès', value: `${childStats?.achievementsUnlocked ?? 0}/${childStats?.totalAchievements ?? 0}`, color: '#FF9A3C' },
                  ].map((s, i) => (
                    <motion.div key={s.label} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.08 }}>
                      <Card className="shadow-md hover:shadow-lg transition-shadow overflow-hidden print:shadow-none print:border print:border-gray-300">
                        <CardContent className="p-4 text-center relative">
                          <div className="absolute inset-0 opacity-5" style={{ backgroundColor: s.color }} />
                          <div className="relative">
                            <span className="text-2xl">{s.emoji}</span>
                            <div className="text-xl font-black mt-1">{s.value}</div>
                            <div className="text-[10px] text-muted-foreground">{s.label}</div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Row 1: Activity per World + Skills */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  {/* Activity per World Bar Chart */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
                    <Card className="shadow-md print:shadow-none print:border print:border-gray-300">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">📊 Activités par monde</CardTitle>
                      </CardHeader>
                      <CardContent className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3 0" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-30} textAnchor="end" height={50} />
                            <YAxis tick={{ fontSize: 10 }} />
                            <Tooltip content={({ active, payload }) => {
                              if (!active || !payload?.length) return null
                              const d = payload[0]?.payload as Record<string, unknown> | undefined
                              return (
                                <div className="bg-white rounded-lg shadow-xl p-2 text-xs border border-border/50">
                                  <p className="font-bold">{d?.name || ''}</p>
                                  <p>{d?.completed || 0}/{d?.total || 0} terminés ({d?.pct || 0}%)</p>
                                </div>
                              )
                            }} />
                            <Bar dataKey="completed" fill="#6BCB77" radius={[4, 4, 0, 4]} name="Terminées" />
                            <Bar dataKey="total" fill="#E0E0E0" radius={[4, 4, 0, 4]} name="Total" />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Skills Radar / Horizontal Bar */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                    <Card className="shadow-md print:shadow-none print:border print:border-gray-300">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">🎯 Compétences par domaine</CardTitle>
                      </CardHeader>
                      <CardContent className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={skillsData} layout="vertical" margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3 0" />
                            <XAxis type="category" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" height={50} />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} tickFormatter={(v: number) => `${v}%`} />
                            <Tooltip content={({ active, payload }) => {
                              if (!active || !payload?.length) return null
                              const d = payload[0]?.payload as Record<string, unknown> | undefined
                              return (
                                <div className="bg-white rounded-lg shadow-xl p-2 text-xs border border-border/50">
                                  <p className="font-bold">{(d?.subject as string) || ''}</p>
                                  <p>{(d?.pct as number) || 0}% maîtrise</p>
                                </div>
                              )
                            }} />
                            <Bar dataKey="pct" fill="#4D96FF" radius={[2, 2, 0, 2]} name="Maîtrise" />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                {/* Row 2: Topics Studied (Donut) + Average Score (Gauge) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                  {/* Topics Studied - Donut Chart */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
                    <Card className="shadow-md print:shadow-none print:border print:border-gray-300">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">📚 Sujets étudiés</CardTitle>
                      </CardHeader>
                      <CardContent className="h-52">
                        <div className="flex items-center h-full gap-2">
                          <div className="flex-1 h-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={topicsData}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={45}
                                  outerRadius={72}
                                  paddingAngle={3}
                                  dataKey="value"
                                >
                                  {topicsData.map((entry, index) => (
                                    <Cell key={`topic-${index}`} fill={entry.fill} stroke="none" />
                                  ))}
                                </Pie>
                                <Tooltip content={({ active, payload }) => {
                                  if (!active || !payload?.length) return null
                                  const d = payload[0]?.payload as Record<string, unknown> | undefined
                                  return (
                                    <div className="bg-white rounded-lg shadow-xl p-2 text-xs border border-border/50">
                                      <p className="font-bold">{(d?.name as string) || ''}</p>
                                      <p>{(d?.value as number) || 0} activités</p>
                                    </div>
                                  )
                                }} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="shrink-0 max-w-[120px] space-y-1">
                            {topicsData.slice(0, 5).map((t, i) => (
                              <div key={i} className="flex items-center gap-1 text-[10px]">
                                <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: t.fill }} />
                                <span className="truncate">{t.name}</span>
                              </div>
                            ))}
                            {topicsData.length > 5 && (
                              <span className="text-[10px] text-muted-foreground">+{topicsData.length - 5} autres</span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Average Score - Gauge/Radial Chart */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
                    <Card className="shadow-md print:shadow-none print:border print:border-gray-300">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">⭐ Score moyen</CardTitle>
                      </CardHeader>
                      <CardContent className="h-52">
                        <div className="flex items-center justify-center h-full">
                          <div className="relative">
                            <ResponsiveContainer width={180} height={140}>
                              <RadialBarChart
                                cx="50%"
                                cy="100%"
                                innerRadius="70%"
                                outerRadius="100%"
                                startAngle={180}
                                endAngle={0}
                                barSize={14}
                                data={[...gaugeBackground, ...gaugeData]}
                              >
                                <RadialBar
                                  background={false}
                                  dataKey="value"
                                  cornerRadius={7}
                                />
                              </RadialBarChart>
                            </ResponsiveContainer>
                            {/* Center label */}
                            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-center">
                              <div className="text-3xl font-black" style={{ color: avgScore >= 2.5 ? '#6BCB77' : avgScore >= 1.5 ? '#FFD93D' : '#FF6B6B' }}>
                                {avgScore.toFixed(1)}
                              </div>
                              <div className="text-xs text-muted-foreground">sur 3 étoiles</div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                {/* Row 3: Learning Trend (Line Chart 30 days) + Weekly Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  {/* Learning Trend - XP over 30 days */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.55 }}>
                    <Card className="shadow-md print:shadow-none print:border print:border-gray-300">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">📈 Tendance d&apos;apprentissage</CardTitle>
                      </CardHeader>
                      <CardContent className="h-52">
                        {xpTrendData.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={xpTrendData} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3 0" vertical={false} />
                              <XAxis dataKey="date" tick={{ fontSize: 9 }} interval={6} />
                              <YAxis tick={{ fontSize: 10 }} />
                              <Tooltip content={({ active, payload, label }) => (
                                <ChartTooltip
                                  active={active}
                                  payload={payload as Array<{ value: number; payload?: Record<string, unknown> }>}
                                  label={label}
                                  items={['XP du jour', 'XP cumulé']}
                                />
                              )} />
                              <Line
                                type="monotone"
                                dataKey="xp"
                                stroke="#FF6B6B"
                                strokeWidth={2}
                                dot={false}
                                name="XP du jour"
                              />
                              <Line
                                type="monotone"
                                dataKey="cumulXP"
                                stroke="#4D96FF"
                                strokeWidth={2}
                                dot={false}
                                strokeDasharray="5 5"
                                name="XP cumulé"
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                            Aucune donnée disponible
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Global Progress Pie */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
                    <Card className="shadow-md print:shadow-none print:border print:border-gray-300">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">📈 Progression globale</CardTitle>
                      </CardHeader>
                      <CardContent className="h-52">
                        <div className="flex items-center h-full gap-4">
                          <div className="flex-1 h-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                                  {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                                  ))}
                                </Pie>
                                <Tooltip content={({ active, payload }) => {
                                  if (!active || !payload?.length) return null
                                  const d = payload[0]?.payload as Record<string, unknown> | undefined
                                  return (
                                    <div className="bg-white rounded-lg shadow-xl p-2 text-xs border border-border/50">
                                      <p className="font-bold">{(d?.name as string) || ''}</p>
                                      <p>{(d?.value as number) || 0} activités</p>
                                    </div>
                                  )
                                }} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="text-center shrink-0">
                            <div className="text-3xl font-black" style={{ color: overallProgress >= 80 ? '#6BCB77' : overallProgress >= 50 ? '#FFD93D' : '#FF6B6B' }}>
                              {overallProgress}%
                            </div>
                            <div className="text-xs text-muted-foreground">complété</div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {completedActivities}/{totalActivities} activités
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                {/* Row 4: Weekly Activity Chart */}
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.65 }}>
                  <Card className="shadow-md mb-6 print:shadow-none print:border print:border-gray-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">📅 Activités des 7 derniers jours</CardTitle>
                    </CardHeader>
                    <CardContent className="h-48">
                      {weeklyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={weeklyData}>
                            <CartesianGrid strokeDasharray="3 3 0" />
                            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                            <Tooltip content={({ active, payload }) => {
                              if (!active || !payload?.length) return null
                              const d = payload[0]?.payload as Record<string, unknown> | undefined
                              return (
                                <div className="bg-white rounded-lg shadow-xl p-2 text-xs border border-border/50">
                                  <p className="font-bold">{(d?.day as string) || ''}</p>
                                  <p>{(d?.value as number) || 0} activités</p>
                                </div>
                              )
                            }} />
                            <Bar dataKey="value" fill="#4D96FF" radius={[4, 4, 0, 4]} name="Activités" />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                          Aucune donnée disponible
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Per-world progress */}
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}>
                  <Card className="shadow-md mb-6 print:shadow-none print:border print:border-gray-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">🌍 Détail par monde</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {worlds.map((world, i) => {
                        const pct = world.activityCount > 0 ? Math.round((world.completedCount / world.activityCount) * 100) : 0
                        return (
                          <div key={world.id} className="flex items-center gap-3">
                            <motion.span
                              className="text-2xl shrink-0"
                              animate={{ y: [0, -3, 0] }}
                              transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                            >
                              {world.emoji}
                            </motion.span>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between text-sm mb-1">
                                <span className="font-bold truncate" style={{ color: world.color }}>{world.name}</span>
                                <span className="text-muted-foreground shrink-0">{world.completedCount}/{world.activityCount}</span>
                              </div>
                              <div className="w-full h-2.5 rounded-full bg-gray-100">
                                <motion.div
                                  className="h-full rounded-full progress-fill"
                                  style={{ backgroundColor: world.color }}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${pct}%` }}
                                  transition={{ delay: 0.5 + i * 0.05, duration: 1 }}
                                />
                              </div>
                            </div>
                            {pct === 100 && <span className="text-xs text-lime font-bold shrink-0">✓</span>}
                            {pct > 0 && pct < 100 && <span className="text-xs font-bold shrink-0" style={{ color: world.color }}>{pct}%</span>}
                          </div>
                        )
                      })}
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Recommendation Cards based on progress */}
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }}>
                  <Card className="shadow-md border-2 border-sky/10 print:shadow-none print:border print:border-gray-300">
                    <CardHeader className="pb-2 bg-gradient-to-r from-sky/5 to-coral/5 rounded-t-lg">
                      <CardTitle className="text-sm flex items-center gap-2">💡 Recommandations personnalisées</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {recommendations.map((rec, i) => (
                        <motion.div
                          key={i}
                          initial={{ x: -10, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 0.85 + i * 0.05 }}
                          className="flex items-start gap-2 text-sm p-3 rounded-xl"
                          style={{ backgroundColor: rec.bgColor }}
                        >
                          <span className="text-xl shrink-0">{rec.emoji}</span>
                          <div>
                            <p className="font-bold text-xs mb-0.5" style={{ color: rec.titleColor }}>{rec.title}</p>
                            <p className="text-muted-foreground">{rec.text}</p>
                          </div>
                        </motion.div>
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Print-only footer */}
                <div className="hidden print:block mt-8 pt-4 border-t border-gray-300 text-center text-xs text-gray-500">
                  <p>KidTech World - Rapport de progression généré le {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p className="mt-1">Total : {completedActivities}/{totalActivities} activités • {childStats?.totalXP ?? 0} XP • {childStats?.achievementsUnlocked ?? 0} succès débloqués</p>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// Helper: get world completion percentage by slug
function getWorldPct(worlds: WorldData[], slug: string): number {
  const matching = worlds.filter((w) => w.slug === slug)
  if (matching.length === 0) return 0
  return (
    matching.reduce((s, w) => s + (w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0), 0) /
    matching.length
  )
}

// Helper: generate smart recommendations
function getRecommendations(
  worlds: WorldData[],
  child: ChildProfile | null,
  stats: ChildStats | null,
  overallProgress: number
): Array<{
  emoji: string
  title: string
  text: string
  bgColor: string
  titleColor: string
}> {
  const recs: Array<{ emoji: string; title: string; text: string; bgColor: string; titleColor: string }> = []

  // 1. Continue with partially completed world
  const partialWorld = worlds.find((w) => w.completedCount > 0 && w.completedCount < w.activityCount)
  if (partialWorld) {
    recs.push({
      emoji: '🎮',
      title: `Continue avec ${partialWorld.emoji} ${partialWorld.name}`,
      text: `${partialWorld.completedCount}/${partialWorld.activityCount} activités terminées. Continuez pour débloquer la suite !`,
      bgColor: 'rgba(77, 150, 255, 0.08)',
      titleColor: '#4D96FF',
    })
  }

  // 2. Try unlocked but not started world
  const notStarted = worlds.find((w) => w.completedCount === 0 && (child?.level ?? 1) >= w.unlockLevel)
  if (notStarted) {
    recs.push({
      emoji: '🌟',
      title: `Essaie ${notStarted.emoji} ${notStarted.name}`,
      text: `Nouveau monde disponible ! Découvrez ${notStarted.description} avec ${notStarted.activityCount} activités.`,
      bgColor: 'rgba(107, 203, 119, 0.08)',
      titleColor: '#6BCB77',
    })
  }

  // 3. All completed
  if (overallProgress === 100) {
    recs.push({
      emoji: '🎉',
      title: 'Félicitations !',
      text: `${child?.name ?? 'Votre enfant'} a complété tous les mondes ! Quel champion ! 🏆`,
      bgColor: 'rgba(255, 217, 61, 0.08)',
      titleColor: '#FF9A3C',
    })
  }

  // 4. Streak recommendation
  if (stats && stats.currentStreak < 3) {
    recs.push({
      emoji: '🔥',
      title: 'Série de jours consécutifs',
      text: `Actuellement ${stats.currentStreak} jour${stats.currentStreak > 1 ? 's' : ''} consécutif${stats.currentStreak > 1 ? 's' : ''}. Encouragez une pratique quotidienne pour des bonus !`,
      bgColor: 'rgba(255, 154, 60, 0.08)',
      titleColor: '#FF9A3C',
    })
  }

  // 5. Time recommendation
  recs.push({
    emoji: '⏰',
    title: 'Temps de jeu idéal',
    text: 'Limiter les sessions à 20-30 minutes pour un apprentissage optimal selon les recherches en neurosciences cognitives.',
    bgColor: 'rgba(155, 89, 182, 0.08)',
    titleColor: '#9B59B6',
  })

  // 6. Motivation
  recs.push({
    emoji: '🧠',
    title: 'Explorez tous les mondes',
    text: 'Chaque monde a des jeux uniques et complémentaires. La variété stimule la curiosité et la rétention !',
    bgColor: 'rgba(46, 196, 182, 0.08)',
    titleColor: '#2EC4B6',
  })

  return recs
}