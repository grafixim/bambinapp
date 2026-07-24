'use client'

// Web Audio API sound effects for KidTech World
// All sounds are generated programmatically - no external files needed

const audioContext = typeof window !== 'undefined' ? (() => {
  try { return new (window.AudioContext || (window as any).webkitAudioContext)() } catch { return null }
})() : null

function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.3, delay = 0) {
  if (!audioContext) return
  const ctx = audioContext
  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()
  
  oscillator.connect(gainNode)
  gainNode.connect(ctx.destination)
  
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay)
  
  gainNode.gain.setValueAtTime(volume, ctx.currentTime + delay)
  gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + duration)
  
  oscillator.start(ctx.currentTime + delay)
  oscillator.stop(ctx.currentTime + delay + duration)
}

function playNoise(duration: number, volume = 0.1, delay = 0) {
  if (!audioContext) return
  const ctx = audioContext
  const bufferSize = ctx.sampleRate * duration
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * volume
  }
  
  const source = ctx.createBufferSource()
  source.buffer = buffer
  
  const gainNode = ctx.createGain()
  gainNode.gain.setValueAtTime(volume, ctx.currentTime + delay)
  gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + duration)
  
  source.connect(gainNode)
  gainNode.connect(ctx.destination)
  source.start(ctx.currentTime + delay)
}

// Resume audio context on user interaction (required by browsers)
function ensureAudioContext() {
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume()
  }
}

// ============ PUBLIC SOUND FUNCTIONS ============

/** Correct answer / success sound */
export function playCorrect() {
  ensureAudioContext()
  playTone(523.25, 0.15, 'sine', 0.25) // C5
  playTone(659.25, 0.15, 'sine', 0.25, 0.12) // E5
  playTone(783.99, 0.25, 'sine', 0.25, 0.24) // G5
}

/** Wrong answer sound */
export function playWrong() {
  ensureAudioContext()
  playTone(200, 0.2, 'sawtooth', 0.15)
  playTone(180, 0.25, 'sawtooth', 0.15, 0.15)
}

/** Level up / achievement unlocked */
export function playLevelUp() {
  ensureAudioContext()
  const notes = [523.25, 659.25, 783.99, 1046.50] // C5, E5, G5, C6
  notes.forEach((freq, i) => {
    playTone(freq, 0.2, 'sine', 0.25, i * 0.12)
  })
}

/** Game complete / big win */
export function playWin() {
  ensureAudioContext()
  const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]
  notes.forEach((freq, i) => {
    playTone(freq, 0.15, 'sine', 0.2, i * 0.08)
  })
  // Sparkle noise
  playNoise(0.3, 0.05, 0.9)
}

/** Card flip sound */
export function playFlip() {
  ensureAudioContext()
  playTone(800, 0.05, 'sine', 0.08)
}

/** Click / tap sound */
export function playClick() {
  ensureAudioContext()
  playTone(600, 0.04, 'sine', 0.1)
}

/** Card match found */
export function playMatch() {
  ensureAudioContext()
  playTone(660, 0.1, 'sine', 0.2)
  playTone(880, 0.15, 'sine', 0.2, 0.1)
}

/** Collect coin / reward */
export function playCoin() {
  ensureAudioContext()
  playTone(1200, 0.08, 'sine', 0.15)
  playTone(1600, 0.12, 'sine', 0.12, 0.06)
}

/** Page transition */
export function playWhoosh() {
  ensureAudioContext()
  playNoise(0.1, 0.08)
  playTone(400, 0.15, 'sine', 0.12)
  playTone(600, 0.1, 'sine', 0.12, 0.12)
}

/** Button hover */
export function playHover() {
  ensureAudioContext()
  playTone(500, 0.03, 'sine', 0.06)
}

/** Welcome / intro fanfare */
export function playFanfare() {
  ensureAudioContext()
  const melody = [523.25, 523.25, 659.25, 783.99, 783.99, 1046.50]
  melody.forEach((freq, i) => {
    const dur = i % 2 === 0 ? 0.15 : 0.3
    playTone(freq, dur, 'sine', 0.2, i * 0.15)
  })
}

/** Streak / daily login */
export function playStreak() {
  ensureAudioContext()
  const notes = [783.99, 880, 987.77, 1046.50, 1174.66]
  notes.forEach((freq, i) => {
    playTone(freq, 0.12, 'triangle', 0.2, i * 0.08)
  })
}

/** Locked world click */
export function playLocked() {
  ensureAudioContext()
  playTone(300, 0.15, 'square', 0.1)
}

/** Mismatch error tone - softer than playWrong, kid-friendly */
export function playMismatch() {
  ensureAudioContext()
  // Two quick descending "womp" tones with a warm feel
  playTone(350, 0.08, 'triangle', 0.15)
  playTone(280, 0.15, 'triangle', 0.12, 0.06)
  playTone(220, 0.2, 'sine', 0.08, 0.15)
}

/** Subtle selection click - for tapping items in games */
export function playSelect() {
  ensureAudioContext()
  // Quick bright pop
  playTone(900, 0.04, 'sine', 0.12)
  playTone(1100, 0.06, 'sine', 0.08, 0.03)
}

/** Cash register / cha-ching purchase sound */
export function playPurchase() {
  ensureAudioContext()
  // Classic two-tone "ding-ding" cash register
  playTone(1318.51, 0.15, 'sine', 0.2) // E6
  playTone(1567.98, 0.2, 'sine', 0.18, 0.12) // G6
  // Sparkle finish
  playTone(2093.00, 0.1, 'sine', 0.1, 0.3) // C7
  playTone(2637.02, 0.15, 'sine', 0.08, 0.38) // E7
  playNoise(0.08, 0.04, 0.32)
}

/** Initialize audio on first user interaction */
export function initAudio() {
  const handler = () => {
    ensureAudioContext()
    document.removeEventListener('click', handler)
    document.removeEventListener('touchstart', handler)
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', handler, { once: true })
    document.addEventListener('touchstart', handler, { once: true })
  }
}
