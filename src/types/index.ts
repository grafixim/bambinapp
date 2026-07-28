export type ViewType =
  | 'welcome'
  | 'age-select'
  | 'create-profile'
  | 'world-map'
  | 'world-detail'
  | 'lessons'
  | 'play-game'
  | 'child-dashboard'
  | 'parent-dashboard'
  | 'leaderboard'
  | 'shop'

export interface ChildProfile {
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
  streakDays: string[]  // ISO date strings (e.g. '2025-07-19')
  bestStreak: number     // best streak ever
}

export interface WorldData {
  id: string
  name: string
  slug: string
  description: string
  emoji: string
  color: string
  minAge: number
  maxAge: number
  orderIndex: number
  unlockLevel: number
  activityCount: number
  completedCount: number
}

export interface ActivityData {
  id: string
  worldId: string
  name: string
  description: string
  type: 'quiz' | 'memory' | 'dragdrop' | 'matching' | 'puzzle' | 'scramble'
  emoji: string
  difficulty: number
  xpReward: number
  coinsReward: number
  starsMax: number
  minAge: number
  maxAge: number
  orderIndex: number
  bestScore: number
  bestStars: number
  completed: boolean
  attempts: number
}

export interface QuestionData {
  id: string
  activityId: string
  question: string
  imageHint?: string
  hint?: string
  options: string[]
  correctAnswer: string
  explanation?: string
  orderIndex: number
}

export interface AchievementData {
  id: string
  name: string
  description: string
  emoji: string
  unlocked: boolean
  unlockedAt?: string
}

export interface LessonSlide {
  id: string
  title: string
  content: string
  emoji: string
  image?: string // path to image in /lessons/ folder
  funFact?: string
}

export interface LessonData {
  id: string
  worldId: string
  title: string
  description: string
  emoji: string
  orderIndex: number
  slides: LessonSlide[]
}

export interface GameResult {
  activityId: string
  score: number
  starsEarned: number
  xpGained: number
  coinsGained: number
  completed: boolean
}

export type AgeGroup = {
  label: string
  range: [number, number]
  emoji: string
  color: string
  description: string
}

export const AGE_GROUPS: AgeGroup[] = [
  { label: '3-4 ans', range: [3, 4], emoji: '🧒', color: '#FFB5E8', description: 'Découverte - Jeux simples et couleurs' },
  { label: '5-6 ans', range: [5, 6], emoji: '👦', color: '#FFD93D', description: 'Exploration - Mémoire et association' },
  { label: '7-8 ans', range: [7, 8], emoji: '🧑', color: '#6BCB77', description: 'Apprentissage - Quiz et défis' },
  { label: '9-10 ans', range: [9, 10], emoji: '👨‍💻', color: '#4D96FF', description: 'Maîtrise - Programmation et logique' },
  { label: '11-12 ans', range: [11, 12], emoji: '🚀', color: '#9B59B6', description: 'Expert - Cybersécurité et IA' },
]

export const LEVEL_THRESHOLDS = [
  0, 50, 120, 220, 350, 520, 730, 1000, 1350, 1800,
  2400, 3200, 4200, 5500, 7000, 9000, 11500, 14500, 18500, 24000
]

export const AVATARS = [
  { seed: 'astronaut', emoji: '👨‍🚀', label: 'Astronaute' },
  { seed: 'robot', emoji: '🤖', label: 'Robot' },
  { seed: 'ninja', emoji: '🥷', label: 'Ninja' },
  { seed: 'wizard', emoji: '🧙', label: 'Magicien' },
  { seed: 'princess', emoji: '👸', label: 'Princesse' },
  { seed: 'pirate', emoji: '🏴‍☠️', label: 'Pirate' },
  { seed: 'scientist', emoji: '🧑‍🔬', label: 'Scientifique' },
  { seed: 'dragon', emoji: '🐉', label: 'Dragon' },
  { seed: 'unicorn', emoji: '🦄', label: 'Licorne' },
  { seed: 'superhero', emoji: '🦸', label: 'Super-héros' },
  { seed: 'cat', emoji: '🐱', label: 'Chat' },
  { seed: 'alien', emoji: '👽', label: 'Alien' },
]
