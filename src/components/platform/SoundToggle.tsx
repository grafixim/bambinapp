'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

function getInitialSoundState(): boolean {
  if (typeof window === 'undefined') return true
  const saved = localStorage.getItem('kidtech-sound')
  const val = saved !== null ? saved === 'true' : true
  ;(window as any).__kidtech_sound = val
  return val
}

export function SoundToggle() {
  const [soundOn, setSoundOn] = useState(getInitialSoundState)

  useEffect(() => {
    ;(window as any).__kidtech_sound = soundOn
  }, [soundOn])

  const toggle = () => {
    const newVal = !soundOn
    setSoundOn(newVal)
    localStorage.setItem('kidtech-sound', String(newVal))
  }

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 3, type: 'spring', stiffness: 300 }}
      whileTap={{ scale: 0.85 }}
      onClick={toggle}
      className="fixed bottom-20 right-4 z-50 w-11 h-11 rounded-full bg-white shadow-lg border border-border/50 flex items-center justify-center text-lg hover:shadow-xl transition-shadow"
      aria-label={soundOn ? 'Désactiver le son' : 'Activer le son'}
      title={soundOn ? 'Son activé' : 'Son désactivé'}
    >
      {soundOn ? (
        <motion.span
          key="on"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring' }}
        >
          🔊
        </motion.span>
      ) : (
        <motion.span
          key="off"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring' }}
        >
          🔇
        </motion.span>
      )}
    </motion.button>
  )
}
