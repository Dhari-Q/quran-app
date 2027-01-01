import { useSyncExternalStore } from 'react'
import { getPrefs, setPrefs } from './store'

export type Theme = 'night' | 'paper'

const listeners = new Set<() => void>()

/** المظهر المحفوظ (الليلي افتراضياً) */
export function currentTheme(): Theme {
  return getPrefs().theme === 'paper' ? 'paper' : 'night'
}

/** تطبيق المظهر على <html> وتحديث لون شريط المتصفح */
export function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = theme
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) meta.content = theme === 'paper' ? '#f4ecd8' : '#050a14'
}

export function setTheme(theme: Theme) {
  setPrefs({ theme })
  applyTheme(theme)
  listeners.forEach((l) => l())
}

export function toggleTheme(): Theme {
  const next: Theme = currentTheme() === 'paper' ? 'night' : 'paper'
  setTheme(next)
  return next
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, currentTheme, () => 'night')
}
