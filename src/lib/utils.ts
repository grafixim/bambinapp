import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getAvatarEmoji(seed: string): string {
  const map: Record<string, string> = {
    astronaut: '👨‍🚀', robot: '🤖', ninja: '🥷', wizard: '🧙',
    princess: '👸', pirate: '🏴‍☠️', scientist: '🧑‍🔬', dragon: '🐉',
    unicorn: '🦄', superhero: '🦸', cat: '🐱', alien: '👽', default: '🎮',
  }
  return map[seed] || '🎮'
}

export function getNextLevelXP(level: number): number {
  const thresholds = [0, 50, 120, 220, 350, 520, 730, 1000, 1350, 1800, 2400, 3200, 4200, 5500, 7000, 9000, 11500, 14500, 18500, 24000]
  return thresholds[level] || (level * level * 50)
}
