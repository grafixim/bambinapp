'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { AVATARS } from '@/types'
import { Button } from '@/components/ui/button'

export function ProfileCreationPage() {
  const navigate = useAppStore((s) => s.navigate)
  const selectedAge = useAppStore((s) => s.selectedAge)
  const setCurrentChild = useAppStore((s) => s.setCurrentChild)
  const setIsLoading = useAppStore((s) => s.setIsLoading)
  const isLoading = useAppStore((s) => s.isLoading)

  const [name, setName] = useState('')
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0])
  const [step, setStep] = useState(1) // 1: choose avatar, 2: enter name
  const [error, setError] = useState('')

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Tu dois choisir un pseudo !')
      return
    }
    if (name.trim().length < 2) {
      setError('Ton pseudo doit avoir au moins 2 lettres !')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 15000)

      const res = await fetch('/api/child', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          age: selectedAge || 7,
          avatarSeed: selectedAvatar.seed,
        }),
        signal: controller.signal,
      })
      clearTimeout(timeout)

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Erreur lors de la création')
        setIsLoading(false)
        return
      }

      const child = await res.json()
      setCurrentChild({
        id: child.id,
        name: child.name,
        age: child.age,
        avatarSeed: child.avatarSeed,
        xp: 0,
        level: 1,
        coins: 0,
        stars: 0,
        streak: 0,
        lastPlayed: null,
        streakDays: [],
        bestStreak: 0,
      })
      navigate('world-map')
    } catch (err) {
      const msg = err instanceof Error && err.name === 'AbortError'
        ? 'Délai dépassé, réessaie !'
        : 'Erreur de connexion'
      setError(msg)
      setIsLoading(false)
    }
  }

  const ageLabel = selectedAge
    ? `${selectedAge} ans`
    : '7 ans'

  return (
    <div className="animated-bg min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-2xl mx-auto w-full text-center">
        {/* Back */}
        <motion.button
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          onClick={() => setStep(1)}
          className="absolute top-4 left-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Retour
        </motion.button>

        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-3xl sm:text-4xl font-black mb-2"
        >
          <span className="gradient-text">Crée ton personnage ! 🦸</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-muted-foreground mb-6"
        >
          Choisis ton avatar et donne-lui un nom ({ageLabel})
        </motion.p>

        {/* Avatar Selection */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <p className="text-sm font-bold text-muted-foreground mb-3 float-label">✨ Choisis ton avatar :</p>
          <div className="stagger-in grid grid-cols-4 sm:grid-cols-6 gap-3 max-w-lg mx-auto">
            {AVATARS.map((avatar, i) => (
              <motion.button
                key={avatar.seed}
                initial={{ scale: 0, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.4 + i * 0.05, type: 'spring', stiffness: 300 }}
                whileHover={{ scale: 1.15, y: -4 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedAvatar(avatar)}
                className={`relative p-3 rounded-xl transition-all duration-300 overflow-hidden ${
                  selectedAvatar.seed === avatar.seed
                    ? 'bg-gradient-to-br from-coral to-pink shadow-lg ring-2 ring-coral scale-105 pulse-shadow'
                    : 'bg-white/80 hover:bg-white shadow-md hover:shadow-lg'
                }`}
              >
                {selectedAvatar.seed === avatar.seed && (
                  <div className="absolute inset-0 badge-shine rounded-xl" />
                )}
                <span className="text-3xl sm:text-4xl relative z-10">{avatar.emoji}</span>
                <span className="block text-[10px] mt-1 font-medium text-muted-foreground truncate relative z-10">
                  {avatar.label}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Selected avatar preview */}
        <motion.div
          layoutId="avatar-preview"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="mb-6"
        >
          <div className="inline-flex flex-col items-center">
            <motion.div
              key={selectedAvatar.seed}
              className="glass-card w-28 h-28 rounded-full bg-gradient-to-br from-lime/30 to-sky/30 flex items-center justify-center shadow-xl mb-2 avatar-glow"
              initial={{ rotate: -10, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            >
              <span className="text-7xl">{selectedAvatar.emoji}</span>
            </motion.div>
            <motion.span
              key={`label-${selectedAvatar.seed}`}
              className="text-sm font-bold text-muted-foreground"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {selectedAvatar.label}
            </motion.span>
          </div>
        </motion.div>

        {/* Name Input */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mb-6 max-w-xs mx-auto"
        >
          <p className="text-sm font-bold text-muted-foreground mb-2">Quel est ton nom ?</p>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError('') }}
            placeholder="Ton pseudo..."
            maxLength={20}
            className="text-center text-lg h-12 rounded-xl border-2 focus:border-coral bg-white/80 px-4 outline-none w-full"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            autoFocus
          />
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-destructive mt-2"
            >
              {error}
            </motion.p>
          )}
        </motion.div>

        {/* Create Button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Button
            onClick={handleCreate}
            disabled={isLoading || !name.trim()}
            size="lg"
            className="magnetic-btn px-10 py-6 rounded-2xl bg-gradient-to-r from-coral to-pink text-white font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:scale-100"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin">⏳</span> Création...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                🚀 Commencer l&apos;aventure !
              </span>
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
