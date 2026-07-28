// Client-side data service using localStorage instead of API calls
// This replaces all fetch('/api/...') calls for Vercel-compatible deployment

import type { ChildProfile, WorldData, ActivityData, QuestionData, AchievementData, GameResult } from '@/types'
import { WORLDS, ACTIVITIES_BY_WORLD, ACHIEVEMENTS, findActivityById, findWorldBySlug, getAllActivities } from '@/lib/seed-data'
import { LEVEL_THRESHOLDS } from '@/types'

// ============ STORAGE HELPERS ============

const DB_KEY = 'bambinapp-db'

interface ProgressEntry {
  activityId: string
  bestScore: number
  bestStars: number
  xpGained: number
  coinsGained: number
  completed: boolean
  attempts: number
  playedAt: string
  lastPlayedAt: string
}

interface AchievementRecord {
  achievementId: string
  unlockedAt: string | null
}

interface StoredDB {
  children: ChildProfile[]
  progress: Record<string, ProgressEntry[]>  // childId -> progress entries
  achievements: Record<string, AchievementRecord[]>  // childId -> achievement records
}

function getDB(): StoredDB {
  if (typeof window === 'undefined') {
    return { children: [], progress: {}, achievements: {} }
  }
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.error('Failed to parse localStorage:', e)
  }
  return { children: [], progress: {}, achievements: {} }
}

function saveDB(db: StoredDB): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch (e) {
    console.error('Failed to save localStorage:', e)
  }
}

function generateId(): string {
  return `child-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function calculateLevel(xp: number): number {
  let level = 1
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1
    else break
  }
  return level
}

// ============ CHILDREN MANAGEMENT ============

export function createChild(profile: { name: string; age: number; avatarSeed: string }): ChildProfile {
  const db = getDB()
  const child: ChildProfile = {
    id: generateId(),
    name: profile.name,
    age: profile.age,
    avatarSeed: profile.avatarSeed,
    xp: 0,
    level: 1,
    coins: 0,
    stars: 0,
    streak: 0,
    lastPlayed: null,
    streakDays: [],
    bestStreak: 0,
  }
  db.children.push(child)
  db.progress[child.id] = []
  db.achievements[child.id] = ACHIEVEMENTS.map((a) => ({ achievementId: a.id, unlockedAt: null }))
  saveDB(db)
  return child
}

export function getChildren(): ChildProfile[] {
  return getDB().children
}

export function getChild(id: string): ChildProfile | null {
  return getDB().children.find((c) => c.id === id) || null
}

export function updateChildStats(childId: string, result: GameResult): void {
  const db = getDB()
  const child = db.children.find((c) => c.id === childId)
  if (!child) return

  child.xp += result.xpGained
  child.coins += result.coinsGained
  child.stars += result.starsEarned
  child.lastPlayed = new Date().toISOString()
  child.level = calculateLevel(child.xp)

  // Update streak
  const today = new Date().toISOString().slice(0, 10)
  const streakDays = [...child.streakDays]
  if (!streakDays.includes(today)) {
    streakDays.push(today)
    streakDays.sort()
    while (streakDays.length > 90) streakDays.shift()
  }
  let currentStreak = 0
  const sortedDays = [...streakDays].sort().reverse()
  const checkDate = new Date(today)
  for (const dayStr of sortedDays) {
    const dayDate = new Date(dayStr)
    const diffDays = Math.floor((checkDate.getTime() - dayDate.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDays === currentStreak || (currentStreak === 0 && diffDays === 0)) {
      currentStreak++
    } else if (diffDays > currentStreak) {
      break
    }
  }
  child.streakDays = streakDays
  child.streak = currentStreak
  child.bestStreak = Math.max(child.bestStreak, currentStreak)

  saveDB(db)
}

export function getChildStats(childId: string): {
  totalXP: number
  totalCoins: number
  totalStars: number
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
  level: number
} {
  const child = getChild(childId)
  if (!child) {
    return {
      totalXP: 0, totalCoins: 0, totalStars: 0, totalGamesPlayed: 0, averageScore: 0,
      totalTimeMinutes: 0, totalTimeFormatted: '0 min', mostPlayedWorld: { name: '-', emoji: '-', count: 0 },
      currentStreak: 0, longestStreak: 0, achievementsUnlocked: 0, totalAchievements: ACHIEVEMENTS.length,
      averageStars: 0, totalActivities: getAllActivities().length, completedActivities: 0, level: 1,
    }
  }

  const db = getDB()
  const progress = db.progress[childId] || []
  const totalGamesPlayed = progress.length
  const averageScore = progress.length > 0
    ? Math.round(progress.reduce((s, p) => s + p.bestScore, 0) / progress.length)
    : 0
  const completedActivities = progress.filter((p) => p.completed).length
  const averageStars = completedActivities > 0
    ? Math.round((progress.filter((p) => p.completed).reduce((s, p) => s + p.bestStars, 0) / completedActivities) * 10) / 10
    : 0

  // Count activities per world
  const worldCounts: Record<string, { name: string; emoji: string; count: number }> = {}
  for (const entry of progress) {
    const activity = findActivityById(entry.activityId)
    if (activity) {
      const world = findWorldBySlug(activity.worldId.replace('world-', ''))
      if (world) {
        if (!worldCounts[world.slug]) {
          worldCounts[world.slug] = { name: world.name, emoji: world.emoji, count: 0 }
        }
        worldCounts[world.slug].count++
      }
    }
  }
  const mostPlayedWorld = Object.values(worldCounts).sort((a, b) => b.count - a.count)[0] || { name: '-', emoji: '-', count: 0 }

  const unlockedAchs = (db.achievements[childId] || []).filter((a) => a.unlockedAt).length

  return {
    totalXP: child.xp,
    totalCoins: child.coins,
    totalStars: child.stars,
    totalGamesPlayed,
    averageScore,
    totalTimeMinutes: Math.round(totalGamesPlayed * 2), // rough estimate
    totalTimeFormatted: `${Math.round(totalGamesPlayed * 2)} min`,
    mostPlayedWorld,
    currentStreak: child.streak,
    longestStreak: child.bestStreak,
    achievementsUnlocked: unlockedAchs,
    totalAchievements: ACHIEVEMENTS.length,
    averageStars,
    totalActivities: getAllActivities().length,
    completedActivities,
    level: child.level,
  }
}

// ============ WORLDS ============

export function getWorlds(childId?: string): WorldData[] {
  const db = getDB()
  const childProgress = childId ? db.progress[childId] || [] : []

  return WORLDS.map((w) => {
    const worldActivities = ACTIVITIES_BY_WORLD[w.slug] || []
    const totalActivities = worldActivities.length
    const completedActivities = childId
      ? worldActivities.filter((a) => {
          const p = childProgress.find((pr) => pr.activityId === a.id)
          return p?.completed
        }).length
      : 0

    return {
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
      activityCount: totalActivities,
      completedCount: completedActivities,
    }
  })
}

export function getWorldBySlug(slug: string, childId?: string): {
  world: WorldData
  activities: ActivityData[]
  progress: Record<string, ProgressEntry>
} | null {
  const worldDef = findWorldBySlug(slug)
  if (!worldDef) return null

  const db = getDB()
  const childProgress = childId ? db.progress[childId] || [] : []
  const progressMap: Record<string, ProgressEntry> = {}
  for (const p of childProgress) {
    progressMap[p.activityId] = p
  }

  const seedActivities = ACTIVITIES_BY_WORLD[slug] || []
  const activities: ActivityData[] = seedActivities.map((a) => {
    const prog = progressMap[a.id]
    return {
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
      bestScore: prog?.bestScore || 0,
      bestStars: prog?.bestStars || 0,
      completed: prog?.completed || false,
      attempts: prog?.attempts || 0,
    }
  })

  const worldActivities = ACTIVITIES_BY_WORLD[slug] || []
  const completedActivities = childId
    ? worldActivities.filter((a) => progressMap[a.id]?.completed).length
    : 0

  const world: WorldData = {
    id: worldDef.id,
    name: worldDef.name,
    slug: worldDef.slug,
    description: worldDef.description,
    emoji: worldDef.emoji,
    color: worldDef.color,
    minAge: worldDef.minAge,
    maxAge: worldDef.maxAge,
    orderIndex: worldDef.orderIndex,
    unlockLevel: worldDef.unlockLevel,
    activityCount: worldActivities.length,
    completedCount: completedActivities,
  }

  return { world, activities, progress: progressMap }
}

// ============ ACTIVITIES ============

export function getActivity(id: string): { activity: ActivityData; questions: QuestionData[] } | null {
  const seedAct = findActivityById(id)
  if (!seedAct) return null

  const db = getDB()
  // Find progress for any child (we use the first progress entry we find for this activity)
  let progress: ProgressEntry | undefined
  for (const childId of Object.keys(db.progress)) {
    const found = db.progress[childId].find((p) => p.activityId === id)
    if (found) { progress = found; break }
  }

  const activity: ActivityData = {
    id: seedAct.id,
    worldId: seedAct.worldId,
    name: seedAct.name,
    description: seedAct.description,
    type: seedAct.type,
    emoji: seedAct.emoji,
    difficulty: seedAct.difficulty,
    xpReward: seedAct.xpReward,
    coinsReward: seedAct.coinsReward,
    starsMax: seedAct.starsMax,
    minAge: seedAct.minAge,
    maxAge: seedAct.maxAge,
    orderIndex: seedAct.orderIndex,
    bestScore: progress?.bestScore || 0,
    bestStars: progress?.bestStars || 0,
    completed: progress?.completed || false,
    attempts: progress?.attempts || 0,
  }

  const questions: QuestionData[] = seedAct.questions.map((q) => ({
    id: q.id,
    activityId: q.activityId,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    hint: q.hint,
    orderIndex: q.orderIndex,
  }))

  return { activity, questions }
}

// ============ PROGRESS ============

export function saveProgress(
  childId: string,
  activityId: string,
  data: { score: number; starsEarned: number; xpGained: number; coinsGained: number }
): void {
  const db = getDB()
  if (!db.progress[childId]) db.progress[childId] = []

  const existing = db.progress[childId].find((p) => p.activityId === activityId)
  if (existing) {
    if (data.score > existing.bestScore) existing.bestScore = data.score
    if (data.starsEarned > existing.bestStars) existing.bestStars = data.starsEarned
    existing.attempts++
    existing.lastPlayedAt = new Date().toISOString()
    if (data.score >= 60) existing.completed = true
    existing.xpGained = data.xpGained
    existing.coinsGained = data.coinsGained
  } else {
    db.progress[childId].push({
      activityId,
      bestScore: data.score,
      bestStars: data.starsEarned,
      xpGained: data.xpGained,
      coinsGained: data.coinsGained,
      completed: data.score >= 60,
      attempts: 1,
      playedAt: new Date().toISOString(),
      lastPlayedAt: new Date().toISOString(),
    })
  }

  // Check achievements
  checkAchievements(db, childId)
  saveDB(db)
}

export function getActivityHistory(childId: string): Array<{
  activityId: string
  activityName: string
  activityEmoji: string
  worldSlug: string
  worldName: string
  worldEmoji: string
  score: number
  starsEarned: number
  playedAt: string
}> {
  const db = getDB()
  const progress = db.progress[childId] || []

  return progress
    .sort((a, b) => new Date(b.lastPlayedAt).getTime() - new Date(a.lastPlayedAt).getTime())
    .map((p) => {
      const seedAct = findActivityById(p.activityId)
      const worldSlug = seedAct ? seedAct.worldId.replace('world-', '') : ''
      const world = worldSlug ? findWorldBySlug(worldSlug) : null
      return {
        activityId: p.activityId,
        activityName: seedAct?.name || 'Activité',
        activityEmoji: seedAct?.emoji || '🎮',
        worldSlug,
        worldName: world?.name || '',
        worldEmoji: world?.emoji || '',
        score: p.bestScore,
        starsEarned: p.bestStars,
        playedAt: p.lastPlayedAt,
      }
    })
}

// Chart-friendly activity history for parent dashboard
export function getActivityHistoryChart(childId: string): {
  dates: string[]
  activityCounts: number[]
  xpPerDay: number[]
  topicsPerDay: string[][]
} {
  const db = getDB()
  const progress = db.progress[childId] || []
  if (progress.length === 0) {
    return { dates: [], activityCounts: [], xpPerDay: [], topicsPerDay: [] }
  }

  // Group by date
  const byDate: Record<string, { count: number; xp: number; topics: string[] }> = {}
  for (const p of progress) {
    const date = p.lastPlayedAt.slice(0, 10)
    if (!byDate[date]) byDate[date] = { count: 0, xp: 0, topics: [] }
    byDate[date].count++
    byDate[date].xp += p.xpGained
    const seedAct = findActivityById(p.activityId)
    if (seedAct) {
      const worldSlug = seedAct.worldId.replace('world-', '')
      byDate[date].topics.push(worldSlug)
    }
  }

  const sortedDates = Object.keys(byDate).sort()
  return {
    dates: sortedDates,
    activityCounts: sortedDates.map((d) => byDate[d].count),
    xpPerDay: sortedDates.map((d) => byDate[d].xp),
    topicsPerDay: sortedDates.map((d) => byDate[d].topics),
  }
}

// ============ ACHIEVEMENTS ============

function checkAchievements(db: StoredDB, childId: string): void {
  const child = db.children.find((c) => c.id === childId)
  if (!child) return

  const progress = db.progress[childId] || []
  const achRecords = db.achievements[childId] || []
  if (achRecords.length === 0) return

  for (const ach of ACHIEVEMENTS) {
    const record = achRecords.find((r) => r.achievementId === ach.id)
    if (!record || record.unlockedAt) continue

    let unlocked = false
    try {
      const cond = JSON.parse(ach.condition)
      switch (cond.type) {
        case 'first_activity':
          unlocked = progress.length > 0
          break
        case 'stars':
          unlocked = child.stars >= cond.value
          break
        case 'level':
          unlocked = child.level >= cond.value
          break
        case 'streak':
          unlocked = child.bestStreak >= cond.value
          break
        case 'coins':
          unlocked = child.coins >= cond.value
          break
        case 'completed_activities':
          unlocked = progress.filter((p) => p.completed).length >= cond.value
          break
        case 'complete_world': {
          const worldActs = ACTIVITIES_BY_WORLD[cond.slug] || []
          unlocked = worldActs.every((a) => progress.some((p) => p.activityId === a.id && p.completed))
          break
        }
        case 'visit_all_worlds':
          unlocked = progress.length > 0 && WORLDS.every((w) =>
            (ACTIVITIES_BY_WORLD[w.slug] || []).some((a) => progress.some((p) => p.activityId === a.id))
          )
          break
      }
    } catch {}

    if (unlocked) {
      record.unlockedAt = new Date().toISOString()
    }
  }
}

export function getAchievements(childId: string): { unlocked: AchievementData[]; locked: AchievementData[] } {
  const db = getDB()
  const records = db.achievements[childId] || []

  const unlocked: AchievementData[] = []
  const locked: AchievementData[] = []

  for (const ach of ACHIEVEMENTS) {
    const record = records.find((r) => r.achievementId === ach.id)
    const data: AchievementData = {
      id: ach.id,
      name: ach.name,
      description: ach.description,
      emoji: ach.emoji,
      unlocked: !!record?.unlockedAt,
      unlockedAt: record?.unlockedAt || undefined,
    }
    if (data.unlocked) unlocked.push(data)
    else locked.push(data)
  }

  return { unlocked, locked }
}

// ============ LEADERBOARD ============

const BOT_NAMES = [
  { name: 'Luna Explorer', avatarSeed: 'unicorn', baseXP: 800 },
  { name: 'Max Robot', avatarSeed: 'robot', baseXP: 650 },
  { name: 'Zoe Wizard', avatarSeed: 'wizard', baseXP: 520 },
  { name: 'Leo Ninja', avatarSeed: 'ninja', baseXP: 400 },
  { name: 'Mia Astronaut', avatarSeed: 'astronaut', baseXP: 300 },
  { name: 'Sam Dragon', avatarSeed: 'dragon', baseXP: 200 },
  { name: 'Lily Princess', avatarSeed: 'princess', baseXP: 150 },
  { name: 'Noah Pirate', avatarSeed: 'pirate', baseXP: 100 },
]

export function getLeaderboard(childId?: string): Array<{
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
  isCurrentChild: boolean
}> {
  const db = getDB()
  const entries: Array<{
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
    isCurrentChild: boolean
  }> = []

  // Add real children
  for (const child of db.children) {
    entries.push({
      id: child.id,
      name: child.name,
      age: child.age,
      avatarSeed: child.avatarSeed,
      xp: child.xp,
      level: child.level,
      coins: child.coins,
      stars: child.stars,
      streak: child.streak,
      lastPlayed: child.lastPlayed,
      isCurrentChild: child.id === childId,
    })
  }

  // Add AI bots
  const today = new Date()
  for (const bot of BOT_NAMES) {
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000)
    const botXP = bot.baseXP + (dayOfYear * 7) % 100
    entries.push({
      id: `bot-${bot.avatarSeed}`,
      name: bot.name,
      age: 8,
      avatarSeed: bot.avatarSeed,
      xp: botXP,
      level: calculateLevel(botXP),
      coins: Math.floor(botXP * 0.6),
      stars: Math.floor(botXP / 10),
      streak: Math.floor(Math.random() * 5) + 1,
      lastPlayed: new Date(today.getTime() - Math.floor(Math.random() * 86400000 * 3)).toISOString(),
      isCurrentChild: false,
    })
  }

  // Sort by XP descending
  entries.sort((a, b) => b.xp - a.xp)

  // Assign ranks and return
  return entries.map((e, i) => ({
    ...e,
    rank: i + 1,
  }))
}
