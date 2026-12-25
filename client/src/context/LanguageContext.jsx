import { createContext, useContext, useState, useEffect } from 'react'
import translations from '../i18n/translations'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('language') || 'en' } catch { return 'en' }
  })
  useEffect(() => {
    try { localStorage.setItem('language', language) } catch {}
  }, [language])
  const t = (key) => translations[language]?.[key] || translations['en'][key] || key
  const isRTL = language === 'ar'

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      <div dir={isRTL ? 'rtl' : 'ltr'} style={{ fontFamily: isRTL ? "'Noto Sans Arabic', Inter, sans-serif" : undefined }}>
        {children}
      </div>
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
