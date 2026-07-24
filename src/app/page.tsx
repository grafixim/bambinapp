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
import { Confetti } from '@/components/platform/Confetti'
import { SoundToggle } from '@/components/platform/SoundToggle'
import { useEffect } from 'react'

export default function Home() {
  const currentView = useAppStore((s) => s.currentView)

  // Auto-seed on first visit
  useEffect(() => {
    fetch('/api/seed', { method: 'POST' }).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 relative">
        <SoundToggle />
        <Confetti />
        {currentView === 'welcome' && <WelcomePage />}
        {currentView === 'age-select' && <AgeSelectPage />}
        {currentView === 'create-profile' && <ProfileCreationPage />}
        {currentView === 'world-map' && <WorldMapPage />}
        {currentView === 'world-detail' && <WorldDetailPage />}
        {currentView === 'play-game' && <GamePlayPage />}
        {currentView === 'child-dashboard' && <ChildDashboardPage />}
        {currentView === 'parent-dashboard' && <ParentDashboardPage />}
      </main>
      <footer className="mt-auto py-4 text-center bg-gradient-to-r from-coral/10 via-sky/10 to-lime/10 border-t border-border">
        <p className="text-sm text-muted-foreground">
          🎮 KidTech World — Apprends l'informatique en jouant ! • Fait avec ❤️ pour les enfants
        </p>
      </footer>
    </div>
  )
}
