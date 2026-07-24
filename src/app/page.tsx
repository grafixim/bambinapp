'use client'

import { useAppStore } from '@/lib/store'
import { WelcomePage } from '@/components/platform/WelcomePage'
import { AgeSelectPage } from '@/components/platform/AgeSelectPage'
import { ProfileCreationPage } from '@/components/platform/ProfileCreationPage'
import { WorldMapPage } from '@/components/platform/WorldMapPage'
import { WorldDetailPage } from '@/components/platform/WorldDetailPage'
import { GamePlayPage } from '@/components/platform/GamePlayPage'
import { GameResultPage } from '@/components/platform/GameResultPage'
import { ChildDashboardPage } from '@/components/platform/ChildDashboardPage'
import { ParentDashboardPage } from '@/components/platform/ParentDashboardPage'
import { ShopPage } from '@/components/platform/ShopPage'
import { LeaderboardPage } from '@/components/platform/LeaderboardPage'
import { Confetti } from '@/components/platform/Confetti'
import { SoundToggle } from '@/components/platform/SoundToggle'
import { SettingsModal } from '@/components/platform/SettingsModal'
import { AchievementToast } from '@/components/platform/AchievementToast'
import { XPPopup } from '@/components/platform/XPPopup'
import { TutorialOverlay } from '@/components/platform/TutorialOverlay'
import { useEffect } from 'react'

export default function Home() {
  const currentView = useAppStore((s) => s.currentView)
  const largeText = useAppStore((s) => s.largeText)
  const highContrast = useAppStore((s) => s.highContrast)
  const reduceMotion = useAppStore((s) => s.reduceMotion)

  // Auto-seed on first visit
  useEffect(() => {
    fetch('/api/seed', { method: 'POST' }).catch(() => {})
  }, [])

  return (
    <div className={`min-h-screen flex flex-col ${largeText ? 'large-text' : ''} ${highContrast ? 'high-contrast' : ''} ${reduceMotion ? 'reduce-motion' : ''}`}>
      <a href="#main-content" className="skip-link">Aller au contenu principal</a>
      <main id="main-content" className="flex-1 relative">
        <TutorialOverlay />
        <SoundToggle />
        <SettingsModal />
        <AchievementToast />
        <XPPopup />
        <Confetti />
        {currentView === 'welcome' && <WelcomePage />}
        {currentView === 'age-select' && <AgeSelectPage />}
        {currentView === 'create-profile' && <ProfileCreationPage />}
        {currentView === 'world-map' && <WorldMapPage />}
        {currentView === 'world-detail' && <WorldDetailPage />}
        {currentView === 'play-game' && <GamePlayPage />}
        {currentView === 'child-dashboard' && <ChildDashboardPage />}
        {currentView === 'parent-dashboard' && <ParentDashboardPage />}
        {currentView === 'shop' && <ShopPage />}
        {currentView === 'leaderboard' && <LeaderboardPage />}
      </main>
      <footer className="mt-auto py-4 text-center relative overflow-hidden">
        {/* Rainbow gradient top border */}
        <div className="absolute top-0 left-0 right-0 h-1" style={{
          background: 'linear-gradient(90deg, #FF6B6B, #FFD93D, #6BCB77, #4D96FF, #9B59B6, #FF85A1, #FF6B6B)',
          backgroundSize: '200% 100%',
          animation: 'textGradientMove 3s linear infinite',
        }} />
        <div className="bg-gradient-to-r from-coral/5 via-sky/5 to-lime/5 pt-4 pb-4 relative">
          {/* Floating emojis */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {['🎮', '🚀', '⭐', '🤖', '🎨', '🧩'].map((emoji, i) => (
              <span
                key={i}
                className="float-emoji text-sm opacity-30"
                style={{
                  left: `${10 + i * 15}%`,
                  top: `${10 + (i % 3) * 30}%`,
                  animationDuration: `${3 + i * 0.5}s`,
                  animationDelay: `${i * 0.7}s`,
                }}
              >
                {emoji}
              </span>
            ))}
          </div>
          <p className="text-sm text-muted-foreground relative z-10">
            🎮 KidTech World — Apprends l&apos;informatique en jouant ! • Fait avec <span className="heart-pulse">❤️</span> pour les enfants
          </p>
        </div>
      </footer>
    </div>
  )
}
