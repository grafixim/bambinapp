'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface UseTTSOptions {
  rate?: number    // Speech rate (0.5 = slow, 1 = normal, 1.5 = fast)
  pitch?: number  // Pitch (0 = low, 1 = normal, 2 = high)
  volume?: number // Volume (0 = mute, 1 = normal)
  lang?: string    // Language code (e.g. 'fr-FR', 'en-US')
}

interface UseTTSReturn {
  speak: (text: string) => void
  stop: () => void
  isSpeaking: boolean
  voicesAvailable: boolean
  currentVoice: SpeechSynthesisVoice | null
}

export function useTTS(options: UseTTSOptions = {}): UseTTSReturn {
  const {
    rate = 0.85,   // Slightly slower for kids
    pitch = 1.1,   // Slightly higher pitch (friendlier for kids)
    volume = 1,
    lang = 'fr-FR',
  } = options

  const [isSpeaking, setIsSpeaking] = useState(false)
  const [currentVoice, setCurrentVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [voicesAvailable, setVoicesAvailable] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // Load voices - they load asynchronously in most browsers
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      if (voices.length > 0) {
        setVoicesAvailable(true)
        // Try to find a French voice
        const frenchVoice = voices.find(v => v.lang.startsWith('fr')) 
          || voices.find(v => v.lang.startsWith('fr-FR'))
          || voices.find(v => v.lang.includes('FR'))
          // Fallback to any available voice
          || voices[0]
        setCurrentVoice(frenchVoice || null)
      }
    }

    loadVoices()
    // Voices may load after page load
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
    
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices)
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    if (!text || text.trim().length === 0) return

    // Stop any current speech
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text.trim())
    utterance.rate = rate
    utterance.pitch = pitch
    utterance.volume = volume
    utterance.lang = lang

    if (currentVoice) {
      utterance.voice = currentVoice
    }

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [rate, pitch, volume, lang, currentVoice])

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  return { speak, stop, isSpeaking, voicesAvailable, currentVoice }
}
