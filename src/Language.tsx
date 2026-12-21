import { useLayoutEffect, useState, type ReactNode } from 'react'
import { ThemeToggle } from './ThemeToggle'
import { Languages } from 'lucide-react'
import { initialLanguage, LocaleContext, preferenceKey, useLocale } from './locale'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(initialLanguage)
  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.title = language === 'ar' ? 'CodnBots — محرّر الدروس' : 'CodnBots Studio — Lecture builder'
  }, [language])

  function toggle() {
    const next = language === 'ar' ? 'en' : 'ar'
    setLanguage(next)
    try {
      window.localStorage.setItem(preferenceKey, next)
    } catch {
      // Storage can be unavailable in private browsing. Keep the current view usable.
    }
  }

  return <LocaleContext.Provider value={{ language, toggle }}>{children}</LocaleContext.Provider>
}

export function DisplayControls() {
  return <div className="display-controls"><ThemeToggle /><LanguageToggle /></div>
}

function LanguageToggle() {
  const { language, toggle } = useLocale()
  const english = language === 'ar'
  return (
    <button type="button" className="language-toggle" onClick={toggle}
      lang={english ? 'en' : 'ar'} dir={english ? 'ltr' : 'rtl'}
      aria-label={english ? 'Switch to English' : 'التبديل إلى العربية'}>
      <Languages size={17} aria-hidden="true" />
      <span>{english ? 'English' : 'العربية'}</span>
    </button>
  )
}
