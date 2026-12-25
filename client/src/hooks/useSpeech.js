import { useCallback } from 'react'
import { useLanguage } from '../context/LanguageContext'

export function useSpeech() {
  const { language } = useLanguage()

  const langMap = { en: 'en-US', es: 'es-ES', fr: 'fr-FR', ar: 'ar-SA' }

  const speak = useCallback((text) => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = langMap[language] || 'en-US'
    utterance.rate = 0.85
    utterance.pitch = 1.0
    utterance.volume = 1.0
    window.speechSynthesis.speak(utterance)
  }, [language])

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  return { speak, stop }
}
