'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { getAvatarEmoji } from '@/lib/utils'
import { getRank } from '@/lib/ranks'

interface LeaderboardEntry {
  id: string
  name: string
  age: number
  avatarSeed: string
  xp: number
  level: number
  coins: number
  stars: number
  streak: number
  lastPlayed: string | null
  rank: number
}

const PODIUM_CONFIG = [
  {
    rank: 1,
    emoji: '🥇',
    label: 'Champion',
    height: 'h-48 sm:h-56',
    barBg: 'from-yellow-300 via-yellow-400 to-amber-500',
    ringColor: '#FFD93D',
    glowColor: 'rgba(255, 217, 61, 0.5)',
    offset: 'order-2',
    delay: 0.6,
  },
  {
    rank: 2,
    emoji: '🥈',
    label: 'Vice-champion',
    height: 'h-36 sm:h-44',
    barBg: 'from-gray-200 via-gray-300 to-gray-400',
    ringColor: '#C0C0C0',
    glowColor: 'rgba(192, 192, 192, 0.4)',
    offset: 'order-1',
    delay: 0.75,
  },
  {
    rank: 3,
    emoji: '🥉',
    label: 'Troisième',
    height: 'h-28 sm:h-36',
    barBg: 'from-orange-300 via-orange-400 to-amber-600',
    ringColor: '#CD7F32',
    glowColor: 'rgba(205, 127, 50, 0.4)',
    offset: 'order-3',
    delay: 0.9,
  },
]

export function LeaderboardPage() {
  const navigate = useAppStore((s) => s.navigate)
  const currentChild = useAppStore((s) => s.currentChild)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'all' | 'week'>('all')

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true)
    try {
      const query = period === 'week' ? '?period=week' : ''
      const res = await fetch(`/api/leaderboard${query}`)
      if (res.ok) {
        const data = await res.json()
        setLeaderboard(data)
      }
    } catch (e) {
      console.error('Failed to fetch leaderboard:', e)
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    fetchLeaderboard()
  }, [fetchLeaderboard])

  const top3 = leaderboard.filter((e) => e.rank <= 3)
  const rest = leaderboard.filter((e) => e.rank > 3)

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center animated-bg">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="text-6xl mb-4"
        >
          🏆
        </motion.div>
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-muted-foreground font-medium"
        >
          Chargement du classement...
        </motion.p>
      </div>
    )
  }

  return (
    <div className="page-enter min-h-screen relative">
      {/* Header */}
      <div className="gradient-shift bg-gradient-to-r from-sun/10 via-coral/10 to-sky/10 border-b border-border sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <motion.button
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('world-map')}
            className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="text-lg">←</span>
            <span>Retour</span>
          </motion.button>
          <div className="flex items-center gap-2">
            <motion.span
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-xl"
            >
              🏆
            </motion.span>
            <h1 className="text-lg sm:text-xl font-black gradient-text">Classement</h1>
          </div>
          <div className="w-16" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Title */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-6"
        >
          <h2 className="text-2xl sm:text-3xl font-black mb-2">
            <span className="text-gradient-animate">🏆 Tableau d&apos;honneur 🏆</span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Les meilleurs aventuriers de KidTech World
          </p>
        </motion.div>

        {/* Period Toggle */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-8"
        >
          <div className="inline-flex rounded-2xl bg-white shadow-md border border-border/50 p-1">
            <button
              onClick={() => setPeriod('all')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                period === 'all'
                  ? 'bg-gradient-to-r from-coral to-pink text-white shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              🌍 Tous les temps
            </button>
            <button
              onClick={() => setPeriod('week')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                period === 'week'
                  ? 'bg-gradient-to-r from-sky to-grape text-white shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              📅 Cette semaine
            </button>
          </div>
        </motion.div>

        {/* Empty State */}
        {leaderboard.length === 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-center py-16"
          >
            <motion.span
              className="text-6xl block mb-4"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🚀
            </motion.span>
            <p className="text-lg font-bold text-muted-foreground mb-2">
              Aucun aventurier pour le moment !
            </p>
            <p className="text-sm text-muted-foreground">
              Joue à des activités pour apparaître ici
            </p>
          </motion.div>
        )}

        {/* Podium for top 3 */}
        {top3.length > 0 && (
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            className="mb-10"
          >
            <div className="relative bg-gradient-to-br from-sun/5 via-white to-sky/5 rounded-3xl p-6 sm:p-8 shadow-xl border border-border/30 overflow-hidden">
              {/* Decorative confetti dots */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="float-emoji text-sm opacity-20"
                    style={{
                      left: `${8 + (i * 8) % 90}%`,
                      top: `${5 + (i * 17) % 80}%`,
                      animationDuration: `${3 + (i % 3)}s`,
                      animationDelay: `${i * 0.4}s`,
                    }}
                  >
                    {['✨', '⭐', '🌟', '💫', '🎊', '🎉'][i % 6]}
                  </span>
                ))}
              </div>

              <div className="relative z-10 flex items-end justify-center gap-3 sm:gap-6">
                {PODIUM_CONFIG.map((config) => {
                  const entry = top3.find((e) => e.rank === config.rank)
                  if (!entry) return null
                  const isCurrentChild = currentChild?.id === entry.id
                  const rank = getRank(entry.level)

                  return (
                    <motion.div
                      key={config.rank}
                      initial={{ y: 60, opacity: 0, scale: 0.8 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{
                        delay: config.delay,
                        type: 'spring',
                        stiffness: 200,
                        damping: 20,
                      }}
                      className={`flex flex-col items-center ${config.offset}`}
                    >
                      {/* Avatar + Name */}
                      <motion.div
                        className="flex flex-col items-center mb-3"
                        whileHover={{ scale: 1.08 }}
                      >
                        {/* Medal emoji */}
                        <motion.span
                          className="text-3xl sm:text-4xl mb-1"
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 2, repeat: Infinity, delay: config.rank * 0.3 }}
                        >
                          {config.emoji}
                        </motion.span>

                        {/* Avatar circle */}
                        <div
                          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-3xl sm:text-4xl shadow-lg border-3 ${
                            isCurrentChild ? 'ring-3 ring-coral' : ''
                          }`}
                          style={{
                            backgroundImage: `linear-gradient(135deg, ${rank.color}30, ${rank.color}10)`,
                            borderColor: isCurrentChild ? undefined : `${rank.color}40`,
                            boxShadow: isCurrentChild
                              ? `0 0 16px ${config.glowColor}, 0 0 32px ${config.glowColor}`
                              : `0 4px 12px ${config.glowColor}`,
                          }}
                        >
                          {getAvatarEmoji(entry.avatarSeed)}
                        </div>

                        {/* Name */}
                        <p
                          className="font-black text-sm sm:text-base mt-2 text-center max-w-[100px] truncate"
                          style={{ color: isCurrentChild ? '#FF6B6B' : '#2D2D2D' }}
                        >
                          {entry.name}
                        </p>
                        {isCurrentChild && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-[10px] font-bold text-coral bg-coral/10 px-2 py-0.5 rounded-full"
                          >
                            C&apos;est toi !
                          </motion.span>
                        )}

                        {/* Stats row */}
                        <div className="flex items-center gap-2 mt-1.5 text-xs">
                          <span className="flex items-center gap-0.5">
                            <span className="text-[10px]">⚡</span>
                            <span className="font-bold" style={{ color: rank.color }}>
                              {rank.emoji} {entry.level}
                            </span>
                          </span>
                          <span className="flex items-center gap-0.5">
                            <span className="star-twinkle text-[10px]">⭐</span>
                            <span className="font-bold text-sun">{entry.xp}</span>
                            <span className="text-muted-foreground">XP</span>
                          </span>
                        </div>
                      </motion.div>

                      {/* Podium bar */}
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        transition={{ delay: config.delay + 0.3, duration: 0.6, ease: 'easeOut' }}
                        className={`w-20 sm:w-28 ${config.height} rounded-t-2xl bg-gradient-to-b ${config.barBg} shadow-lg relative overflow-hidden flex items-end justify-center pb-3`}
                        style={{
                          perspective: '800px',
                        }}
                      >
                        {/* Shine effect */}
                        <div className="absolute inset-0 shimmer" />
                        {/* Rank number */}
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: config.delay + 0.6, type: 'spring' }}
                          className="text-4xl sm:text-5xl font-black text-white/40 relative z-10"
                          style={{
                            textShadow: '0 2px 8px rgba(0,0,0,0.15)',
                          }}
                        >
                          {config.rank}
                        </motion.span>
                      </motion.div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* Full leaderboard list */}
        {leaderboard.length > 0 && (
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="space-y-2.5"
          >
            {/* Column headers */}
            <div className="flex items-center gap-3 px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
              <span className="w-8 text-center">#</span>
              <span className="flex-1">Joueur</span>
              <span className="w-14 text-center hidden sm:block">Niveau</span>
              <span className="w-16 text-right">⭐ XP</span>
              <span className="w-12 text-right hidden sm:block">Étoiles</span>
              <span className="w-12 text-right hidden sm:block">🪙 Pièces</span>
            </div>

            {/* List entries */}
            <AnimatePresence mode="popLayout">
              {(rest.length > 0 ? rest : leaderboard).map((entry, index) => {
                const isCurrentChild = currentChild?.id === entry.id
                const rank = getRank(entry.level)

                return (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ x: -40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 40, opacity: 0 }}
                    transition={{
                      delay: 0.55 + index * 0.05,
                      type: 'spring',
                      stiffness: 200,
                      damping: 20,
                    }}
                    whileHover={{ x: 4, scale: 1.01 }}
                    className={`flex items-center gap-3 rounded-2xl p-3 sm:p-4 shadow-sm border transition-all duration-300 ${
                      isCurrentChild
                        ? 'bg-gradient-to-r from-coral/8 via-coral/4 to-transparent border-coral/30 ring-2 ring-coral/20'
                        : 'bg-white border-border/40 hover:border-border hover:shadow-md'
                    }`}
                  >
                    {/* Rank */}
                    <div className="w-8 text-center">
                      {entry.rank <= 3 ? (
                        <motion.span
                          className="text-xl"
                          animate={{ scale: [1, 1.15, 1] }}
                          transition={{ duration: 2, repeat: Infinity, delay: entry.rank * 0.2 }}
                        >
                          {['🥇', '🥈', '🥉'][entry.rank - 1]}
                        </motion.span>
                      ) : (
                        <span className="text-sm font-black text-muted-foreground">{entry.rank}</span>
                      )}
                    </div>

                    {/* Avatar + Name */}
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <div
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-lg sm:text-xl shadow-sm border shrink-0"
                        style={{
                          backgroundImage: `linear-gradient(135deg, ${rank.color}25, ${rank.color}10)`,
                          borderColor: `${rank.color}30`,
                        }}
                      >
                        {getAvatarEmoji(entry.avatarSeed)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{entry.name}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {rank.emoji} {rank.title}
                        </p>
                      </div>
                      {isCurrentChild && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="shrink-0 text-[9px] font-bold text-white bg-coral px-1.5 py-0.5 rounded-full"
                        >
                          TOI
                        </motion.span>
                      )}
                    </div>

                    {/* Level */}
                    <div className="w-14 text-center hidden sm:block">
                      <span
                        className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-bold"
                        style={{ backgroundColor: `${rank.color}15`, color: rank.color }}
                      >
                        {rank.emoji} {entry.level}
                      </span>
                    </div>

                    {/* XP */}
                    <div className="w-16 text-right">
                      <span className="text-sm font-black text-sun">{entry.xp}</span>
                      <span className="text-[10px] text-muted-foreground ml-0.5">XP</span>
                    </div>

                    {/* Stars */}
                    <div className="w-12 text-right hidden sm:block">
                      <span className="flex items-center justify-end gap-0.5">
                        <span className="star-twinkle text-xs">⭐</span>
                        <span className="text-sm font-bold text-sun">{entry.stars}</span>
                      </span>
                    </div>

                    {/* Coins */}
                    <div className="w-12 text-right hidden sm:block">
                      <span className="flex items-center justify-end gap-0.5">
                        <span className="text-xs">🪙</span>
                        <span className="text-sm font-bold text-orange">{entry.coins}</span>
                      </span>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* My rank card (if current child not in top visible) */}
        {currentChild && leaderboard.length > 0 && !leaderboard.some((e) => e.id === currentChild.id) && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-coral/10 to-pink/10 border-2 border-coral/20 text-center"
          >
            <p className="text-sm text-muted-foreground">
              💡 Joue à des activités cette{' '}
              {period === 'week' ? 'semaine' : 'période'} pour apparaître dans le classement !
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
