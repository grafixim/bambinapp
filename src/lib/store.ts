import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ViewType, ChildProfile, WorldData, ActivityData, GameResult, LessonData } from '@/types'

interface AppState {
  // Navigation
  currentView: ViewType
  previousView: ViewType | null
  navigate: (view: ViewType) => void
  goBack: () => void

  // Selected age for profile creation
  selectedAge: number | null
  setSelectedAge: (age: number) => void

  // Current child profile
  currentChild: ChildProfile | null
  setCurrentChild: (child: ChildProfile) => void
  updateChildStats: (result: GameResult) => void

  // Worlds data
  worlds: WorldData[]
  setWorlds: (worlds: WorldData[]) => void

  // Current world
  currentWorld: WorldData | null
  setCurrentWorld: (world: WorldData) => void

  // Activities in current world
  currentActivities: ActivityData[]
  setCurrentActivities: (activities: ActivityData[]) => void

  // Current activity being played
  currentActivity: ActivityData | null
  setCurrentActivity: (activity: ActivityData | null) => void

  // Lessons
  currentLesson: LessonData | null
  setCurrentLesson: (lesson: LessonData | null) => void
  completedLessons: string[]
  markLessonCompleted: (lessonId: string) => void

  // Confetti animation trigger
  showConfetti: boolean
  setShowConfetti: (show: boolean) => void

  // Toast message
  toastMessage: string | null
  setToastMessage: (msg: string | null) => void

  // Loading state
  isLoading: boolean
  setIsLoading: (loading: boolean) => void

  // Settings modal
  showSettings: boolean
  setShowSettings: (show: boolean) => void
  soundEnabled: boolean
  setSoundEnabled: (enabled: boolean) => void

  // Achievement toast
  newAchievement: { name: string; emoji: string; description: string } | null
  setNewAchievement: (achievement: { name: string; emoji: string; description: string } | null) => void

  // XP Popups
  xpPopups: Array<{ id: number; amount: number; type: 'xp' | 'coins' | 'stars' }>
  addXPPopup: (amount: number, type: 'xp' | 'coins' | 'stars') => void
  removeXPPopup: (id: number) => void

  // Shop
  purchasedItems: string[]
  purchaseItem: (itemId: string, cost: number) => boolean
  spendCoins: (amount: number) => boolean

  // Accessibility
  largeText: boolean
  setLargeText: (v: boolean) => void
  highContrast: boolean
  setHighContrast: (v: boolean) => void
  reduceMotion: boolean
  setReduceMotion: (v: boolean) => void
  voiceEnabled: boolean
  setVoiceEnabled: (v: boolean) => void

  // Tutorial
  showTutorial: boolean
  setShowTutorial: (show: boolean) => void

  // Reset
  resetApp: () => void
}

let popupIdCounter = 0

const initialState = {
  currentView: 'welcome' as ViewType,
  previousView: null as ViewType | null,
  selectedAge: null as number | null,
  currentChild: null as ChildProfile | null,
  worlds: [] as WorldData[],
  currentWorld: null as WorldData | null,
  currentActivities: [] as ActivityData[],
  currentActivity: null as ActivityData | null,
  currentLesson: null as LessonData | null,
  completedLessons: [] as string[],
  showConfetti: false,
  toastMessage: null as string | null,
  isLoading: false,
  showSettings: false,
  soundEnabled: true,
  newAchievement: null as { name: string; emoji: string; description: string } | null,
  xpPopups: [] as Array<{ id: number; amount: number; type: 'xp' | 'coins' | 'stars' }>,
  purchasedItems: [] as string[],
  largeText: false,
  highContrast: false,
  reduceMotion: false,
  voiceEnabled: true,
  showTutorial: false,
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      navigate: (view) => set({ previousView: get().currentView, currentView: view }),
      goBack: () => {
        const prev = get().previousView
        if (prev) set({ currentView: prev, previousView: null })
      },

      setSelectedAge: (age) => set({ selectedAge: age }),

      setCurrentChild: (child) => set({ currentChild: child }),

      updateChildStats: (result) => {
        const child = get().currentChild
        if (!child) return
        const today = new Date().toISOString().slice(0, 10)
        const streakDays = [...child.streakDays]
        // Add today if not already present
        if (!streakDays.includes(today)) {
          streakDays.push(today)
          // Sort and keep last 90 days
          streakDays.sort()
          while (streakDays.length > 90) streakDays.shift()
        }
        // Calculate current streak (consecutive days ending today)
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
        const bestStreak = Math.max(child.bestStreak, currentStreak)
        set({
          currentChild: {
            ...child,
            xp: child.xp + result.xpGained,
            coins: child.coins + result.coinsGained,
            stars: child.stars + result.starsEarned,
            streak: currentStreak,
            lastPlayed: new Date().toISOString(),
            streakDays,
            bestStreak,
          },
        })
      },

      setWorlds: (worlds) => set({ worlds }),
      setCurrentWorld: (world) => set({ currentWorld: world }),
      setCurrentActivities: (activities) => set({ currentActivities: activities }),
      setCurrentActivity: (activity) => set({ currentActivity: activity }),

      setCurrentLesson: (lesson) => set({ currentLesson: lesson }),
      completedLessons: get().completedLessons || [],
      markLessonCompleted: (lessonId) => {
        const completed = get().completedLessons
        if (!completed.includes(lessonId)) {
          set({ completedLessons: [...completed, lessonId] })
        }
      },

      setShowConfetti: (show) => set({ showConfetti: show }),
      setToastMessage: (msg) => set({ toastMessage: msg }),
      setIsLoading: (loading) => set({ isLoading: loading }),


      setShowSettings: (show) => set({ showSettings: show }),
      soundEnabled: true,
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),

      setNewAchievement: (achievement) => set({ newAchievement: achievement }),


      addXPPopup: (amount, type) => {
        const id = ++popupIdCounter
        set({ xpPopups: [...get().xpPopups, { id, amount, type }] })
        setTimeout(() => {
          set({ xpPopups: get().xpPopups.filter((p) => p.id !== id) })
        }, 2000)
      },
      removeXPPopup: (id) => set({ xpPopups: get().xpPopups.filter((p) => p.id !== id) }),

      purchaseItem: (itemId, cost) => {
        const child = get().currentChild
        if (!child) return false
        const purchased = get().purchasedItems
        if (purchased.includes(itemId)) return false
        if (child.coins < cost) return false
        set({
          purchasedItems: [...purchased, itemId],
          currentChild: { ...child, coins: child.coins - cost },
        })
        return true
      },
      spendCoins: (amount) => {
        const child = get().currentChild
        if (!child) return false
        if (child.coins < amount) return false
        set({ currentChild: { ...child, coins: child.coins - amount } })
        return true
      },

      largeText: false,
      setLargeText: (v) => set({ largeText: v }),
      highContrast: false,
      setHighContrast: (v) => set({ highContrast: v }),
      setReduceMotion: (v) => set({ reduceMotion: v }),
      voiceEnabled: true,
      setVoiceEnabled: (v) => set({ voiceEnabled: v }),
      setShowTutorial: (show) => set({ showTutorial: show }),

      resetApp: () => set(initialState),
    }),
    {
      name: 'kidtech-platform',
      partialize: (state) => ({
        currentChild: state.currentChild,
        selectedAge: state.selectedAge,
        soundEnabled: state.soundEnabled,
        purchasedItems: state.purchasedItems,
        largeText: state.largeText,
        highContrast: state.highContrast,
        reduceMotion: state.reduceMotion,
        voiceEnabled: state.voiceEnabled,
        completedLessons: state.completedLessons,
      }),
    }
  )
)
