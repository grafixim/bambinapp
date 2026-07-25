'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { playPurchase, playMismatch } from '@/lib/sounds'

interface HintButtonProps {
  hint: string
  cost: number
  revealed: boolean
  onReveal: () => void
  disabled?: boolean
  color: string
}

export function HintButton({ cost, revealed, onReveal, disabled, color }: HintButtonProps) {
  const spendCoins = useAppStore((s) => s.spendCoins)
  const setToastMessage = useAppStore((s) => s.setToastMessage)

  const handleReveal = () => {
    if (revealed || disabled) return

    const success = spendCoins(cost)
    if (success) {
      playPurchase()
      onReveal()
    } else {
      playMismatch()
      setToastMessage('Pas assez de pièces !')
    }
  }

  if (revealed) {
    return null
  }

  return (
    <div className="mt-4">
      {!revealed && (
        <motion.button
          onClick={handleReveal}
          disabled={disabled}
          whileHover={!disabled ? { scale: 1.05 } : {}}
          whileTap={!disabled ? { scale: 0.95 } : {}}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all border-2"
          style={{
            backgroundColor: `${color}10`,
            borderColor: `${color}40`,
            color: color,
          }}
        >
          <span className="text-lg">💡</span>
          <span className="flex items-center gap-1">
            <span className="text-base">{cost}</span>
            <span className="text-base">🪙</span>
          </span>
        </motion.button>
      )}
    </div>
  )
}

interface HintCardProps {
  hint: string
  color: string
}

export function HintCard({ hint, color }: HintCardProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="mt-3 rounded-xl p-4 shadow-md border-2"
        style={{
          backgroundColor: `${color}08`,
          borderColor: `${color}30`,
        }}
      >
        <div className="flex items-start gap-2">
          <motion.span
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.1 }}
            className="text-xl shrink-0"
          >
            ✅
          </motion.span>
          <p className="text-sm font-medium leading-relaxed" style={{ color }}>
            {hint}
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
