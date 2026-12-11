import type { Bookmark, Prefs } from '../types'

const PREFS_KEY = 'quran.prefs.v1'
const LAST_KEY = 'quran.last.v1'
const BM_KEY = 'quran.bookmarks.v1'
const PAGE_KEY = 'quran.page.v1'

const DEFAULT_PREFS: Prefs = { tafsir: 'muyassar', fontSize: 2, reciter: 'ar.alafasy', repeat: 1 }

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* تجاهل */
  }
}

export function getPrefs(): Prefs {
  return read<Prefs>(PREFS_KEY, DEFAULT_PREFS)
}

export function setPrefs(patch: Partial<Prefs>): Prefs {
  const next = { ...getPrefs(), ...patch }
  write(PREFS_KEY, next)
  return next
}

export function getLastRead(): { surah: number; ayah: number } | null {
  try {
    const raw = localStorage.getItem(LAST_KEY)
    return raw ? (JSON.parse(raw) as { surah: number; ayah: number }) : null
  } catch {
    return null
  }
}

export function setLastRead(surah: number, ayah: number) {
  write(LAST_KEY, { surah, ayah })
}

/** آخر صفحة تصفحتها في وضع المصحف (1..604) */
export function getLastPage(): number {
  try {
    const raw = localStorage.getItem(PAGE_KEY)
    const v = raw ? JSON.parse(raw) : 0
    return typeof v === 'number' && v >= 1 && v <= 604 ? v : 0
  } catch {
    return 0
  }
}

export function setLastPage(n: number) {
  write(PAGE_KEY, n)
}

export function getBookmarks(): Bookmark[] {
  try {
    const raw = localStorage.getItem(BM_KEY)
    return raw ? (JSON.parse(raw) as Bookmark[]) : []
  } catch {
    return []
  }
}

export function toggleBookmark(surah: number, ayah: number): Bookmark[] {
  const list = getBookmarks()
  const i = list.findIndex((b) => b.surah === surah && b.ayah === ayah)
  if (i >= 0) list.splice(i, 1)
  else list.unshift({ surah, ayah, ts: Date.now() })
  write(BM_KEY, list.slice(0, 30))
  return list
}
