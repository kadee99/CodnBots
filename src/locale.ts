import { createContext, useContext } from 'react'
import { arabic } from './arabic'

export type Language = 'en' | 'ar'
export const preferenceKey = 'codnbots-language-v1'
export const LocaleContext = createContext({ language: 'en' as Language, toggle: (): void => undefined })

export function initialLanguage(): Language {
  try {
    return window.localStorage.getItem(preferenceKey) === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}

// Only call this for UI strings. Teacher content and server data are not translations.
export function inArabic(label: string): string {
  const key = label.trim()
  if (Object.hasOwn(arabic, key)) return label.replace(key, () => arabic[key])
  return label
}

const identity = (label: string) => label

export function useLocale() {
  const { language, toggle } = useContext(LocaleContext)
  return { language, toggle, t: language === 'ar' ? inArabic : identity }
}

// The simulation compares its original messages when scoring a mission.
export function arabicTrace(message: string): string {
  const repeat = /^Repeat (\d+) times\.$/.exec(message)
  if (repeat) return 'كرّر ' + repeat[1] + ' مرات.'
  const loop = /^While clear: at most (\d+) iterations\.$/.exec(message)
  if (loop) return 'طالما الطريق سالك، بحد أقصى ' + loop[1] + ' تكرارات.'
  const scan = /^Scanned checkpoint (\d+)\.$/.exec(message)
  if (scan) return 'مُسحت نقطة التفتيش ' + scan[1] + '.'
  const direction = /^Facing (north|east|south|west)\.$/.exec(message)
  if (direction) return 'الاتجاه نحو ' + inArabic(direction[1]) + '.'
  return inArabic(message)
}
