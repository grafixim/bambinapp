'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'

export function Confetti() {
  const showConfetti = useAppStore((s) => s.showConfetti)
  const setShowConfetti = useAppStore((s) => s.setShowConfetti)
  const [pieces, setPieces] = useState<Array<{ id: number; color: string; left: string; delay: string; drift: string }>>([])

  useEffect(() => {
    if (showConfetti) {
      const colors = ['#FF6B6B', '#FFD93D', '#4D96FF', '#6BCB77', '#9B59B6', '#FF85A1', '#FF9A3C', '#2EC4B6']
      const newPieces = Array.from({ length: 60 }, (_, i) => ({
        id: i,
        color: colors[Math.floor(Math.random() * colors.length)],
        left: `${Math.random() * 100}vw`,
        delay: `${Math.random() * 2}s`,
        drift: `${(Math.random() - 0.5) * 200}px`,
      }))
      setPieces(newPieces)
      const timer = setTimeout(() => setShowConfetti(false), 4000)
      return () => clearTimeout(timer)
    }
  }, [showConfetti, setShowConfetti])

  if (!showConfetti || pieces.length === 0) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            backgroundColor: piece.color,
            left: piece.left,
            animationDelay: piece.delay,
            animationDuration: `${2 + Math.random() * 3}s`,
            '--drift': piece.drift,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            width: `${8 + Math.random() * 8}px`,
            height: `${8 + Math.random() * 8}px`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}


