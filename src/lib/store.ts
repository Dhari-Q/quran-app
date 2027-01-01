import type { Bookmark, Note, PrayerPrefs, Prefs, WirdData } from '../types'

const PREFS_KEY = 'quran.prefs.v1'
const LAST_KEY = 'quran.last.v1'
const BM_KEY = 'quran.bookmarks.v1'
const PAGE_KEY = 'quran.page.v1'
const NOTES_KEY = 'quran.notes.v1'
const WIRD_KEY = 'quran.wird.v1'
const PRAYER_KEY = 'quran.prayer.v1'
const ADHKAR_KEY = 'quran.adhkar.v1'
const RECENT_SEARCH_KEY = 'quran.recentSearch.v1'

const DEFAULT_PREFS: Prefs = {
  tafsir: 'muyassar',
  fontSize: 2,
  reciter: 'ar.alafasy',
  repeat: 1,
  rate: 1,
  translation: '',
  theme: 'night',
}
const DEFAULT_PRAYER: PrayerPrefs = {
  method: 'UmmAlQura',
  lat: null,
  lng: null,
  notify: false,
}

/** تاريخ اليوم المحلي بصيغة YYYY-MM-DD */
export function todayKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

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

/** الحد الأقصى للعلامات المرجعية — عند تجاوزه تُحذف الأقدم تلقائياً */
export const BOOKMARK_LIMIT = 30

export function toggleBookmark(surah: number, ayah: number): Bookmark[] {
  const list = getBookmarks()
  const i = list.findIndex((b) => b.surah === surah && b.ayah === ayah)
  if (i >= 0) list.splice(i, 1)
  else list.unshift({ surah, ayah, ts: Date.now() })
  const next = list.slice(0, BOOKMARK_LIMIT)
  write(BM_KEY, next)
  return next
}

export function removeBookmark(surah: number, ayah: number): Bookmark[] {
  const list = getBookmarks().filter((b) => !(b.surah === surah && b.ayah === ayah))
  write(BM_KEY, list)
  return list
}

/* ----------------------------- الملاحظات ----------------------------- */

export function getNotes(): Note[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? (list as Note[]) : []
  } catch {
    return []
  }
}

export function getNote(surah: number, ayah: number): Note | null {
  return getNotes().find((n) => n.surah === surah && n.ayah === ayah) ?? null
}

/** حفظ ملاحظة (أو حذفها إن كان النص فارغاً) */
export function saveNote(surah: number, ayah: number, text: string): Note[] {
  const trimmed = text.trim()
  const list = getNotes().filter((n) => !(n.surah === surah && n.ayah === ayah))
  if (trimmed) list.unshift({ surah, ayah, text: trimmed, ts: Date.now() })
  write(NOTES_KEY, list)
  return list
}

export function deleteNote(surah: number, ayah: number): Note[] {
  const list = getNotes().filter((n) => !(n.surah === surah && n.ayah === ayah))
  write(NOTES_KEY, list)
  return list
}

/* ------------------------- الورد اليومي والختمة ------------------------- */

const EMPTY_WIRD = (): WirdData => ({ plan: 0, start: todayKey(), pages: {} })

export function getWird(): WirdData {
  try {
    const raw = localStorage.getItem(WIRD_KEY)
    const v = raw ? (JSON.parse(raw) as Partial<WirdData>) : null
    if (!v) return EMPTY_WIRD()
    const plan = [0, 30, 60, 90].includes(Number(v.plan)) ? Number(v.plan) : 0
    const pages: Record<string, number[]> = {}
    if (v.pages && typeof v.pages === 'object') {
      for (const [k, arr] of Object.entries(v.pages)) {
        if (Array.isArray(arr)) pages[k] = arr.filter((n) => typeof n === 'number')
      }
    }
    return {
      plan,
      start: typeof v.start === 'string' ? v.start : todayKey(),
      pages,
    }
  } catch {
    return EMPTY_WIRD()
  }
}

/** ضبط خطة الختمة — تبدأ ختمة جديدة من اليوم */
export function setWirdPlan(plan: number): WirdData {
  const w: WirdData = { plan, start: todayKey(), pages: {} }
  write(WIRD_KEY, w)
  return w
}

/** تسجيل قراءة صفحة مصحف اليوم (بلا تكرار) */
export function logWirdPage(n: number): WirdData {
  const w = getWird()
  if (!Number.isInteger(n) || n < 1 || n > 604) return w
  const k = todayKey()
  const arr = w.pages[k] ?? []
  if (arr.includes(n)) return w
  arr.push(n)
  arr.sort((a, b) => a - b)
  // الاحتفاظ بآخر ١٢٠ يوماً فقط كي لا يكبر التخزين
  const keys = Object.keys(w.pages)
  if (keys.length > 120) {
    const keep = keys.sort().slice(-120)
    const pruned: Record<string, number[]> = {}
    for (const key of keep) pruned[key] = w.pages[key]
    pruned[k] = arr
    w.pages = pruned
  } else {
    w.pages[k] = arr
  }
  write(WIRD_KEY, w)
  return w
}

/* ------------------------ إعدادات الصلاة والقبلة ------------------------ */

export function getPrayerPrefs(): PrayerPrefs {
  return read<PrayerPrefs>(PRAYER_KEY, DEFAULT_PRAYER)
}

export function setPrayerPrefs(patch: Partial<PrayerPrefs>): PrayerPrefs {
  const next = { ...getPrayerPrefs(), ...patch }
  write(PRAYER_KEY, next)
  return next
}

/* ------------------------------ الأذكار ------------------------------ */

export function getAdhkarProgress(): Record<string, number> {
  try {
    const raw = localStorage.getItem(ADHKAR_KEY)
    const v = raw ? (JSON.parse(raw) as { date?: string; counts?: Record<string, number> }) : null
    if (!v || v.date !== todayKey() || !v.counts) return {}
    return v.counts
  } catch {
    return {}
  }
}

export function setAdhkarProgress(counts: Record<string, number>) {
  write(ADHKAR_KEY, { date: todayKey(), counts })
}

/* --------------------------- آخر عمليات البحث --------------------------- */

/** الحد الأقصى لعمليات البحث المحفوظة محلياً */
export const RECENT_SEARCH_LIMIT = 8

export function getRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCH_KEY)
    const v = raw ? (JSON.parse(raw) as unknown) : null
    if (!Array.isArray(v)) return []
    return v.filter((x): x is string => typeof x === 'string' && x.trim().length >= 2).slice(0, RECENT_SEARCH_LIMIT)
  } catch {
    return []
  }
}

export function addRecentSearch(query: string): string[] {
  const q = query.trim()
  if (q.length < 2) return getRecentSearches()
  const next = [q, ...getRecentSearches().filter((x) => x !== q)].slice(0, RECENT_SEARCH_LIMIT)
  write(RECENT_SEARCH_KEY, next)
  return next
}

export function clearRecentSearches(): string[] {
  try {
    localStorage.removeItem(RECENT_SEARCH_KEY)
  } catch {
    /* تجاهل */
  }
  return []
}
