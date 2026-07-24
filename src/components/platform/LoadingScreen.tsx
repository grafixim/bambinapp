'use client'

import { motion } from 'framer-motion'

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-gradient-to-br from-coral/10 via-sky/10 to-lime/10">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute w-64 h-64 rounded-full bg-coral/10 blur-3xl"
          animate={{
            x: [0, 100, -50, 0],
            y: [0, -80, 40, 0],
            scale: [1, 1.2, 0.8, 1],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ top: '10%', left: '10%' }}
        />
        <motion.div
          className="absolute w-48 h-48 rounded-full bg-sky/10 blur-3xl"
          animate={{
            x: [0, -60, 80, 0],
            y: [0, 60, -40, 0],
            scale: [1, 0.8, 1.2, 1],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          style={{ bottom: '20%', right: '15%' }}
        />
        <motion.div
          className="absolute w-56 h-56 rounded-full bg-lime/10 blur-3xl"
          animate={{
            x: [0, 40, -80, 0],
            y: [0, -40, 60, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          style={{ top: '40%', left: '50%' }}
        />
      </div>

      {/* Logo */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="relative mb-8"
      >
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-coral to-orange shadow-2xl flex items-center justify-center glow-ring">
          <motion.span
            className="text-5xl"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            🎮
          </motion.span>
        </div>
        {/* Orbiting emoji */}
        <motion.span
          className="absolute text-xl"
          animate={{
            rotate: 360,
          }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          style={{
            top: '-10px',
            left: '50%',
            transformOrigin: '0 52px',
          }}
        >
          ⭐
        </motion.span>
        <motion.span
          className="absolute text-lg"
          animate={{
            rotate: -360,
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          style={{
            bottom: '-8px',
            right: '-5px',
            transformOrigin: '44px 0px',
          }}
        >
          ✨
        </motion.span>
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-2xl sm:text-3xl font-black gradient-text mb-2"
      >
        KidTech World
      </motion.h1>

      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-sm text-muted-foreground mb-8"
      >
        Chargement de l&apos;aventure...
      </motion.p>

      {/* Animated loading dots */}
      <div className="flex gap-3">
        {['🧩', '💡', '🚀'].map((emoji, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -12, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.2,
            }}
            className="text-2xl"
          >
            {emoji}
          </motion.div>
        ))}
      </div>

      {/* Progress bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="w-48 h-2 bg-gray-200 rounded-full mt-8 overflow-hidden"
      >
        <motion.div
          className="h-full bg-gradient-to-r from-coral via-orange to-sun rounded-full"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ width: '50%' }}
        />
      </motion.div>
    </div>
  )
}
