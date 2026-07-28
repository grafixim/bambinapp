'use client'

import { useAppStore } from '@/lib/store'
import { WelcomePage } from '@/components/platform/WelcomePage'
import { AgeSelectPage } from '@/components/platform/AgeSelectPage'
import { ProfileCreationPage } from '@/components/platform/ProfileCreationPage'
import { WorldMapPage } from '@/components/platform/WorldMapPage'
import { WorldDetailPage } from '@/components/platform/WorldDetailPage'
import { GamePlayPage } from '@/components/platform/GamePlayPage'
import { LessonPage } from '@/components/platform/LessonPage'
import { ChildDashboardPage } from '@/components/platform/ChildDashboardPage'
import { ParentDashboardPage } from '@/components/platform/ParentDashboardPage'
import { ShopPage } from '@/components/platform/ShopPage'
import { LeaderboardPage } from '@/components/platform/LeaderboardPage'
import { Confetti } from '@/components/platform/Confetti'
import { SoundToggle } from '@/components/platform/SoundToggle'
import { SettingsModal } from '@/components/platform/SettingsModal'
import { AchievementToast } from '@/components/platform/AchievementToast'
import { XPPopup } from '@/components/platform/XPPopup'
import { PWAInstallPrompt, PWALoadingIndicator } from '@/components/platform/PWAInstallPrompt'
// TutorialOverlay removed - was blocking clicks with AnimatePresence backdrop
// LoadingScreen removed - was blocking clicks in viewer
import { useEffect, useState, useCallback, useRef } from 'react'
import { WORLDS } from '@/lib/seed-data'
import type { WorldData } from '@/types'

// Educational tips that change every 5 seconds
const educationalTips = [
  '💡 Savais-tu ? Un ordinateur peut faire des milliards de calculs par seconde !',
  '🌐 Le premier site web a été créé en 1991 par Tim Berners-Lee !',
  '🤖 L\'intelligence artificielle peut apprendre à jouer aux jeux vidéo !',
  '💻 Le clavier QWERTY a été inventé en 1873 !',
  '🔒 Un mot de passe fort contient au moins 12 caractères !',
  '🎮 Les jeux vidéo aident à développer la réflexion et la créativité !',
  '🧠 Le cerveau humain contient environ 86 milliards de neurones !',
  '⚙️ Les robots industriels ont commencé à travailler dans les usines en 1961 !',
  '🎨 L\'art numérique existe depuis les années 1960 !',
  '📡 Le Wi-Fi utilise des ondes radio comme la radio et la télévision !',
  '🖱️ La première souris d\'ordinateur était en bois !',
  '🌍 Plus de 5 milliards de personnes utilisent Internet aujourd\'hui !',
]

export default function BambinApp() {
  const currentView = useAppStore((s) => s.currentView)
  const largeText = useAppStore((s) => s.largeText)
  const highContrast = useAppStore((s) => s.highContrast)
  const reduceMotion = useAppStore((s) => s.reduceMotion)
  const isLoading = useAppStore((s) => s.isLoading)
  const setWorlds = useAppStore((s) => s.setWorlds)

  // Load worlds from embedded seed data on first visit
  useEffect(() => {
    const worldsData: WorldData[] = WORLDS.map((w) => ({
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
      activityCount: 0,
      completedCount: 0,
    }))
    setWorlds(worldsData)
  }, [setWorlds])

  return (
    <div className={`min-h-screen flex flex-col ${largeText ? 'large-text' : ''} ${highContrast ? 'high-contrast' : ''} ${reduceMotion ? 'reduce-motion' : ''}`}>
      <a href="#main-content" className="skip-link">Aller au contenu principal</a>
      <main id="main-content" className="flex-1 relative">
        <SoundToggle />
        <SettingsModal />
        <AchievementToast />
        <XPPopup />
        <Confetti />
        <PWALoadingIndicator />
        <PWAInstallPrompt />
        {currentView === 'welcome' && <WelcomePage />}
        {currentView === 'age-select' && <AgeSelectPage />}
        {currentView === 'create-profile' && <ProfileCreationPage />}
        {currentView === 'world-map' && <WorldMapPage />}
        {currentView === 'world-detail' && <WorldDetailPage />}
        {currentView === 'lessons' && <LessonPage />}
        {currentView === 'play-game' && <GamePlayPage />}
        {currentView === 'child-dashboard' && <ChildDashboardPage />}
        {currentView === 'parent-dashboard' && <ParentDashboardPage />}
        {currentView === 'shop' && <ShopPage />}
        {currentView === 'leaderboard' && <LeaderboardPage />}
      </main>
      <footer className="mt-auto relative overflow-hidden pwa-safe-bottom">
        {/* Rainbow gradient top border */}
        <div className="absolute top-0 left-0 right-0 h-1" style={{
          background: 'linear-gradient(90deg, #FF6B6B, #FFD93D, #6BCB77, #4D96FF, #9B59B6, #FF85A1, #2EC4B6, #FF6B6B)',
          backgroundSize: '200% 100%',
          animation: 'textGradientMove 3s linear infinite',
        }} />
        <div className="gradient-footer pt-5 pb-5 relative">
          {/* Animated floating emojis */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {['🎮', '🚀', '⭐', '🤖', '🎨', '🧩', '💻', '🌐', '🛡️', '⚙️', '💡', '🏆', '🦄', '🌈', '🎯'].map((emoji, i) => (
              <span
                key={i}
                className="float-emoji text-sm opacity-25"
                style={{
                  left: `${(i * 7 + 3) % 95}%`,
                  top: `${(i * 13 + 5) % 80 + 5}%`,
                  animationDuration: `${3 + (i % 5) * 0.7}s`,
                  animationDelay: `${(i * 0.4) % 3}s`,
                }}
              >
                {emoji}
              </span>
            ))}
          </div>

          {/* Animated educational tip */}
          <AnimatedTip />

          {/* Main footer text */}
          <p className="text-sm text-muted-foreground relative z-10 mt-3">
            🧒 BambinApp — L&apos;univers tech des tout petits • Fait avec <span className="heart-pulse">❤️</span> pour les enfants
          </p>
        </div>
      </footer>
    </div>
  )
}

// Animated tip component that changes every 5 seconds
function AnimatedTip() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(true)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const changeTip = useCallback(() => {
    setIsVisible(false)
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % educationalTips.length)
      setIsVisible(true)
    }, 500)
  }, [])

  useEffect(() => {
    intervalRef.current = setInterval(changeTip, 5000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [changeTip])

  return (
    <div className="relative z-10 text-center min-h-[2rem]">
      <p
        className={`text-xs text-muted-foreground/80 transition-all duration-500 ${
          isVisible ? 'tip-fade-enter' : 'tip-fade-exit'
        }`}
      >
        {educationalTips[currentIndex]}
      </p>
    </div>
  )
}
