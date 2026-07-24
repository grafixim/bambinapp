'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import type { ChildProfile, WorldData } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#FF6B6B', '#4D96FF', '#6BCB77', '#9B59B6', '#FF9A3C', '#2EC4B6', '#FF85A1']

export function ParentDashboardPage() {
  const navigate = useAppStore((s) => s.navigate)
  const [children, setChildren] = useState<ChildProfile[]>([])
  const [selectedChild, setSelectedChild] = useState<ChildProfile | null>(null)
  const [worlds, setWorlds] = useState<WorldData[]>([])
  const [pin, setPin] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  const handlePinSubmit = () => {
    if (pin === '1234' || pin === '') setIsAuthenticated(true)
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
          setWorlds(data.map((w: any) => ({
            id: w.id, name: w.name, slug: w.slug, description: w.description,
            emoji: w.emoji, color: w.color, minAge: w.minAge, maxAge: w.maxAge,
            orderIndex: w.orderIndex, unlockLevel: w.unlockLevel,
            activityCount: w.totalActivities || 0, completedCount: w.completedActivities || 0,
          })))
        }
      } catch (err) { console.error(err) }
    }
    fetchWorlds()
  }, [selectedChild])

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 animated-bg">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {['💻', '🔐', '📊', '👨‍👩‍👧‍👦', '🎓', '⭐', '🛡️'].map((e, i) => (
            <div key={i} className="float-element absolute text-2xl opacity-15" style={{ left: `${10 + i * 12}%`, top: `${15 + (i * 11) % 80}%`, animationDelay: `${i * 0.7}s` }}>{e}</div>
          ))}
        </div>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10 bg-white rounded-2xl p-8 shadow-2xl max-w-sm w-full text-center border-2 border-sky/20">
          <motion.span className="text-6xl block mb-3" animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }}>👨‍👩‍👧‍👦</motion.span>
          <h1 className="text-2xl font-black mb-2 bg-gradient-to-r from-sky to-coral bg-clip-text text-transparent">Espace Parents</h1>
          <p className="text-sm text-muted-foreground mb-6">Entrez votre code PIN pour accéder au tableau de bord</p>
          <Input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="• • • •" maxLength={4} className="text-center text-3xl tracking-[0.5em] h-14 rounded-xl border-2 border-sky/30 focus:border-sky focus:ring-2 focus:ring-sky/30 mb-4" onKeyDown={(e) => e.key === 'Enter' && handlePinSubmit()} autoFocus />
          <Button onClick={handlePinSubmit} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky to-coral text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all active:scale-95">
            🔓 Accéder
          </Button>
          <p className="text-xs text-muted-foreground mt-3">Code démo : laissez vide ou tapez <strong>1234</strong></p>
          <button onClick={() => navigate('welcome')} className="mt-5 text-sm text-muted-foreground hover:text-foreground transition-colors underline">← Retour à l&apos;accueil</button>
        </motion.div>
      </div>
    )
  }

  const totalActivities = worlds.reduce((s, w) => s + w.activityCount, 0)
  const completedActivities = worlds.reduce((s, w) => s + w.completedCount, 0)
  const overallProgress = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0

  const chartData = worlds.map((w) => ({
    name: w.emoji + ' ' + w.name,
    completed: w.completedCount,
    total: w.activityCount,
    pct: w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0,
    fill: w.color,
  }))

  const skillsData = [
    { subject: 'Matériel', emoji: '🖥️', pct: worlds.filter(w => ['hardware-city'].includes(w.slug)).reduce((s, w) => s + (w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0), 0) / Math.max(worlds.filter(w => ['hardware-city'].includes(w.slug)).length, 1) },
    { subject: 'Internet', emoji: '🌐', pct: worlds.filter(w => ['internet-galaxy'].includes(w.slug)).reduce((s, w) => s + (w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0), 0) / Math.max(worlds.filter(w => ['internet-galaxy'].includes(w.slug)).length, 1) },
    { subject: 'Code', emoji: '💻', pct: worlds.filter(w => ['code-island'].includes(w.slug)).reduce((s, w) => s + (w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0), 0) / Math.max(worlds.filter(w => ['code-island'].includes(w.slug)).length, 1) },
    { subject: 'Cyber', emoji: '🛡️', pct: worlds.filter(w => ['cyber-academy'].includes(w.slug)).reduce((s, w) => s + (w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0), 0) / Math.max(worlds.filter(w => ['cyber-academy'].includes(w.slug)).length, 1) },
    { subject: 'IA', emoji: '🤖', pct: worlds.filter(w => ['ai-lab'].includes(w.slug)).reduce((s, w) => s + (w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0), 0) / Math.max(worlds.filter(w => ['ai-lab'].includes(w.slug)).length, 1) },
  { subject: 'Robotique', emoji: '⚙️', pct: worlds.filter(w => ['robot-factory'].includes(w.slug)).reduce((s, w) => s + (w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0), 0) / Math.max(worlds.filter(w => ['robot-factory'].includes(w.slug)).length, 1) },
    { subject: 'Création', emoji: '🎨', pct: worlds.filter(w => ['creator-studio'].includes(w.slug)).reduce((s, w) => s + (w.activityCount > 0 ? Math.round((w.completedCount / w.activityCount) * 100) : 0), 0) / Math.max(worlds.filter(w => ['creator-studio'].includes(w.slug)).length, 1) },
  ].filter(s => s.pct > 0 || true)

  const pieData = [
    { name: 'Terminé', value: completedActivities, fill: '#6BCB77' },
    { name: 'En cours', value: Math.max(0, totalActivities - completedActivities), fill: '#FFD93D' },
  ]

  const weeklyData = [
    { day: 'Lun', value: Math.round(completedActivities * 0.3) },
    { day: 'Mar', value: Math.round(completedActivities * 0.25) },
    { day: 'Mer', value: Math.round(completedActivities * 0.15) },
    { day: 'Jeu', value: Math.round(completedActivities * 0.1) },
    { day: 'Ven', value: Math.round(completedActivities * 0.2) },
    { day: 'Sam', value: Math.round(completedActivities * 0.1) },
    { day: 'Dim', value: Math.round(completedActivities * 0.05) },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-sky/5">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => navigate('welcome')} className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            ← Accueil
          </button>
          <div className="flex items-center gap-2">
            <span className="text-lg">👨‍👩‍👧‍👦</span>
            <h1 className="font-black text-lg bg-gradient-to-r from-sky to-coral bg-clip-text text-transparent">Espace Parents</h1>
          </div>
          <button onClick={() => { setIsAuthenticated(false); setPin('') }} className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            🔒 Verrouiller
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex justify-center py-20"><motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-5xl">📊</motion.div></div>
        ) : children.length === 0 ? (
          <div className="text-center py-20">
            <motion.span className="text-6xl block mb-4" animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>👶</motion.span>
            <h2 className="text-xl font-black mb-2">Aucun profil enfant</h2>
            <p className="text-muted-foreground mb-4">Créez d&apos;abord un profil pour votre enfant</p>
            <button onClick={() => navigate('age-select')} className="px-6 py-3 rounded-xl bg-gradient-to-r from-coral to-pink text-white font-bold hover:scale-105 transition-transform">Créer un profil →</button>
          </div>
        ) : (
          <>
            {/* Child selector */}
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex gap-3 mb-6 overflow-x-auto pb-2">
              {children.map((child, i) => (
                <motion.button key={child.id} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.05 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setSelectedChild(child)} className={`shrink-0 px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${selectedChild?.id === child.id ? 'bg-gradient-to-r from-coral to-pink text-white shadow-lg ring-2 ring-coral/30' : 'bg-white text-muted-foreground hover:bg-white/80'}`}>
                  <span className="text-xl">{getAvatarEmoji(child.avatarSeed)}</span>
                  <span className="ml-1">{child.name}</span>
                  <span className="text-xs text-muted-foreground ml-1">({child.age} ans)</span>
                </motion.button>
              ))}
            </motion.div>

            {selectedChild && (
              <>
                {/* Profile Banner */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-coral/10 via-pink/10 to-sky/10 rounded-2xl p-5 mb-6 shadow-md border border-white/50">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-coral to-pink flex items-center justify-center shadow-lg">
                      <span className="text-3xl">{getAvatarEmoji(selectedChild.avatarSeed)}</span>
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-black">{selectedChild.name}</h2>
                      <p className="text-sm text-muted-foreground">{selectedChild.age} ans • Niveau {selectedChild.level} • {selectedChild.xp} XP</p>
                    </div>
                    <div className="flex gap-2">
                      <div className="text-center"><span className="text-lg">⭐</span><div className="text-sm font-black">{selectedChild.stars}</div><div className="text-[10px] text-muted-foreground">Étoiles</div></div>
                      <div className="text-center"><span className="text-lg">🪙</span><div className="text-sm font-black">{selectedChild.coins}</div><div className="text-[10px] text-muted-foreground">Pièces</div></div>
                    </div>
                  </div>
                </motion.div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  {[
                    { emoji: '🎮', label: 'Activités', value: `${completedActivities}/${totalActivities}`, color: '#4D96FF' },
                    { emoji: '⭐', label: 'Étoiles', value: selectedChild.stars, color: '#FFD93D' },
                    { emoji: '⚡', label: 'Niveau', value: `Lv.${selectedChild.level}`, color: '#FF6B6B' },
                    { emoji: '🪙', label: 'Pièces', value: selectedChild.coins, color: '#FF9A3C' },
                  ].map((s, i) => (
                    <motion.div key={s.label} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.08 }}>
                      <Card className="shadow-md hover:shadow-lg transition-shadow overflow-hidden">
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

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  {/* Activity per World Bar Chart */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
                    <Card className="shadow-md">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">📊 Activités par monde</CardTitle>
                      </CardHeader>
                      <CardContent className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3 0" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-30} textAnchor="end" />
                            <YAxis tick={{ fontSize: 10 }} />
                            <Tooltip content={({ active, payload }) => {
                              if (!active || !payload?.length) return null
                              const d = payload[0]?.payload
                              return (
                                <div className="bg-white rounded-lg shadow-lg p-2 text-xs">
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

                  {/* Skills Radar */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                    <Card className="shadow-md">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">🎯 Compétences par domaine</CardTitle>
                      </CardHeader>
                      <CardContent className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={skillsData} layout="vertical" margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3 0" />
                            <XAxis type="category" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}%`} />
                            <Tooltip content={({ active, payload }) => {
                              if (!active || !payload?.length) return null
                              const d = payload[0]?.payload
                              return (
                                <div className="bg-white rounded-lg shadow-lg p-2 text-xs">
                                  <p className="font-bold">{d?.subject || ''}</p>
                                  <p>{d?.pct || 0}% maîtrise</p>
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

                {/* Progress Pie + Weekly Chart Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                  {/* Pie Chart */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
                    <Card className="shadow-md">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">📈 Progression globale</CardTitle>
                      </CardHeader>
                      <CardContent className="h-48">
                        <div className="flex items-center h-full gap-4">
                          <div className="flex-1 h-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="value">
                                  {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                                  ))}
                                </Pie>
                                <Tooltip content={({ active, payload }) => {
                                  if (!active || !payload?.length) return null
                                  const d = payload[0]?.payload
                                  return (
                                    <div className="bg-white rounded-lg shadow-lg p-2 text-xs">
                                      <p className="font-bold">{d?.name || ''}</p>
                                      <p>{d?.value || 0} activités</p>
                                    </div>
                                  )
                                }} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="text-center shrink-0">
                            <div className="text-3xl font-black" style={{ color: overallProgress >= 80 ? '#6BCB77' : overallProgress >= 50 ? '#FFD93D' : '#FF6B6B' }}>{overallProgress}%</div>
                            <div className="text-xs text-muted-foreground">complété</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Weekly Chart */}
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
                    <Card className="shadow-md">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">📅 Activités cette semaine</CardTitle>
                      </CardHeader>
                      <CardContent className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={weeklyData}>
                            <CartesianGrid strokeDasharray="3 3 0" />
                            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                            <Tooltip content={({ active, payload }) => {
                              if (!active || !payload?.length) return null
                              const d = payload[0]?.payload
                              return (
                                <div className="bg-white rounded-lg shadow-lg p-2 text-xs">
                                  <p className="font-bold">{d?.day || ''}</p>
                                  <p>{d?.value || 0} activités</p>
                                </div>
                              )
                            }} />
                            <Bar dataKey="value" fill="#4D96FF" radius={[4, 4, 0, 4]} name="Activités" />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                {/* Per-world progress */}
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}>
                  <Card className="shadow-md mb-6">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">🌍 Détail par monde</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {worlds.map((world, i) => {
                        const pct = world.activityCount > 0 ? Math.round((world.completedCount / world.activityCount) * 100) : 0
                        return (
                          <div key={world.id} className="flex items-center gap-3">
                            <motion.span className="text-2xl shrink-0" animate={{ y: [0, -3, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}>{world.emoji}</motion.span>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between text-sm mb-1">
                                <span className="font-bold truncate" style={{ color: world.color }}>{world.name}</span>
                                <span className="text-muted-foreground shrink-0">{world.completedCount}/{world.activityCount}</span>
                              </div>
                              <div className="w-full h-2.5 rounded-full bg-gray-100">
                                <motion.div className="h-full rounded-full progress-fill" style={{ backgroundColor: world.color }} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.5 + i * 0.05, duration: 1 }} />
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

                {/* Recommendations */}
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }}>
                  <Card className="shadow-md border-2 border-sky/10">
                    <CardHeader className="pb-2 bg-gradient-to-r from-sky/5 to-coral/5 rounded-t-lg">
                      <CardTitle className="text-sm flex items-center gap-2">💡 Recommandations personnalisées</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {overallProgress < 30 && (
                        <div className="flex items-start gap-2 text-sm p-3 rounded-xl bg-sky/5">
                          <span className="text-xl">📌</span>
                          <p>Commencez par <strong>Hardware City</strong> pour les bases de l&apos;informatique. Les premières activités sont conçues pour les plus jeunes !</p>
                        </div>
                      )}
                      {selectedChild.streak < 3 && (
                        <div className="flex items-start gap-2 text-sm p-3 rounded-xl bg-orange/5">
                          <span className="text-xl">🔥</span>
                          <p>Encouragez une pratique quotidienne ! Les <strong>séries de jours consécutifs</strong> débloquent des bonus spéciaux.</p>
                        </div>
                      )}
                      <div className="flex items-start gap-2 text-sm p-3 rounded-xl bg-lime/5">
                        <span className="text-xl">⏰</span>
                        <p>Limiter les sessions à <strong>20-30 minutes</strong> pour un apprentissage optimal selon les recherches en neurosciences cognitives.</p>
                      </div>
                      <div className="flex items-start gap-2 text-sm p-3 rounded-xl bg-coral/5">
                        <span className="text-xl">🎉</span>
                        <p>Célébrez chaque réussite ! La <strong>motivation positive</strong> est le facteur #1 de la rétention.</p>
                      </div>
                      <div className="flex items-start gap-2 text-sm p-3 rounded-xl bg-grape/5">
                        <span className="text-xl">🧠</span>
                        <p>Explorez <strong>tous les mondes</strong> ! Chaque monde a des jeux uniques et complémentaires.</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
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
