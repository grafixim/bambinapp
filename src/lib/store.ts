import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ViewType, ChildProfile, WorldData, ActivityData, GameResult } from '@/types'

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

  // Confetti animation trigger
  showConfetti: boolean
  setShowConfetti: (show: boolean) => void

  // Toast message
  toastMessage: string | null
  setToastMessage: (msg: string | null) => void

  // Loading state
  isLoading: boolean
  setIsLoading: (loading: boolean) => void

  // Reset
  resetApp: () => void
}

const initialState = {
  currentView: 'welcome' as ViewType,
  previousView: null as ViewType | null,
  selectedAge: null as number | null,
  currentChild: null as ChildProfile | null,
  worlds: [] as WorldData[],
  currentWorld: null as WorldData | null,
  currentActivities: [] as ActivityData[],
  currentActivity: null as ActivityData | null,
  showConfetti: false,
  toastMessage: null as string | null,
  isLoading: false,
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
        set({
          currentChild: {
            ...child,
            xp: child.xp + result.xpGained,
            coins: child.coins + result.coinsGained,
            stars: child.stars + result.starsEarned,
            lastPlayed: new Date().toISOString(),
          },
        })
      },

      setWorlds: (worlds) => set({ worlds }),
      setCurrentWorld: (world) => set({ currentWorld: world }),
      setCurrentActivities: (activities) => set({ currentActivities: activities }),
      setCurrentActivity: (activity) => set({ currentActivity: activity }),

      showConfetti: false,
      setShowConfetti: (show) => set({ showConfetti: show }),
      toastMessage: null,
      setToastMessage: (msg) => set({ toastMessage: msg }),
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),

      resetApp: () => set(initialState),
    }),
    {
      name: 'kidtech-platform',
      partialize: (state) => ({
        currentChild: state.currentChild,
        selectedAge: state.selectedAge,
      }),
    }
  )
)
