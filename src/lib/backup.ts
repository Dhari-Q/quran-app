import { BOOKMARK_LIMIT, todayKey } from './store'
import type { Bookmark, Note } from '../types'

/** النسخة الاحتياطية: ملف JSON واحد يجمع بيانات المستخدم المحفوظة على الجهاز */
export const BACKUP_APP = 'quran-app'
export const BACKUP_VERSION = 1

/** مفاتيح التخزين المشمولة في النسخة الاحتياطية (بيانات المستخدم فقط) */
export const BACKUP_KEYS = [
  'quran.prefs.v1',
  'quran.last.v1',
  'quran.bookmarks.v1',
  'quran.page.v1',
  'quran.notes.v1',
  'quran.wird.v1',
  'quran.prayer.v1',
  'quran.adhkar.v1',
] as const

export type BackupKey = (typeof BACKUP_KEYS)[number]

export interface BackupFile {
  app: typeof BACKUP_APP
  version: typeof BACKUP_VERSION
  exportedAt: string
  data: Partial<Record<BackupKey, unknown>>
}

export type BackupError = 'invalid-json' | 'invalid-format' | 'unsupported-version' | 'empty'

export type ParseResult = { ok: true; backup: BackupFile } | { ok: false; error: BackupError }

export type ImportResult = { ok: true; applied: number; keys: BackupKey[] } | { ok: false; error: BackupError }

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

const isAyah = (v: unknown): v is number => isInt(v, 1, 300)

function cleanPrefs(v: unknown): Record<string, unknown> | null {
  if (!isObj(v)) return null
  const out: Record<string, unknown> = {}
  if (typeof v.tafsir === 'string') out.tafsir = v.tafsir
  if (isNum(v.fontSize) && v.fontSize >= 0.8 && v.fontSize <= 4) out.fontSize = v.fontSize
  if (typeof v.reciter === 'string') out.reciter = v.reciter
  if (v.repeat === 0 || v.repeat === 1 || v.repeat === 3 || v.repeat === 5) out.repeat = v.repeat
  if (isNum(v.rate) && v.rate >= 0.5 && v.rate <= 3) out.rate = v.rate
  if (typeof v.translation === 'string') out.translation = v.translation
  return Object.keys(out).length ? out : null
}

function cleanLast(v: unknown): { surah: number; ayah: number } | null {
  if (!isObj(v) || !isInt(v.surah, 1, 114) || !isAyah(v.ayah)) return null
  return { surah: v.surah, ayah: v.ayah }
}

function cleanBookmarks(v: unknown): Bookmark[] | null {
  if (!Array.isArray(v)) return null
  const out: Bookmark[] = []
  for (const item of v) {
    if (!isObj(item) || !isInt(item.surah, 1, 114) || !isAyah(item.ayah) || !isNum(item.ts)) continue
    if (out.some((b) => b.surah === item.surah && b.ayah === item.ayah)) continue
    out.push({ surah: item.surah, ayah: item.ayah, ts: item.ts })
    if (out.length >= BOOKMARK_LIMIT) break
  }
  return out
}

function cleanPage(v: unknown): number | null {
  return isInt(v, 1, 604) ? v : null
}

function cleanNotes(v: unknown): Note[] | null {
  if (!Array.isArray(v)) return null
  const out: Note[] = []
  const seen = new Set<string>()
  for (const item of v) {
    if (!isObj(item) || !isInt(item.surah, 1, 114) || !isAyah(item.ayah)) continue
    if (typeof item.text !== 'string' || !item.text.trim() || !isNum(item.ts)) continue
    const id = `${item.surah}:${item.ayah}`
    if (seen.has(id)) continue
    seen.add(id)
    out.push({ surah: item.surah, ayah: item.ayah, text: item.text.trim(), ts: item.ts })
  }
  return out
}

function cleanWird(v: unknown): { plan: number; start: string; pages: Record<string, number[]> } | null {
  if (!isObj(v)) return null
  const plan = [0, 30, 60, 90].includes(Number(v.plan)) ? Number(v.plan) : 0
  const start = typeof v.start === 'string' ? v.start : ''
  const pages: Record<string, number[]> = {}
  if (isObj(v.pages)) {
    for (const [k, arr] of Object.entries(v.pages)) {
      if (!Array.isArray(arr)) continue
      pages[k] = arr.filter((n): n is number => isInt(n, 1, 604))
    }
  }
  return { plan, start, pages }
}

function cleanPrayer(v: unknown): Record<string, unknown> | null {
  if (!isObj(v)) return null
  const method = typeof v.method === 'string' && v.method ? v.method : 'UmmAlQura'
  const validLat = isNum(v.lat) && v.lat >= -90 && v.lat <= 90
  const validLng = isNum(v.lng) && v.lng >= -180 && v.lng <= 180
  const hasCoords = validLat && validLng
  return {
    method,
    lat: hasCoords ? (v.lat as number) : null,
    lng: hasCoords ? (v.lng as number) : null,
    notify: v.notify === true,
  }
}

function cleanAdhkar(v: unknown): { date: string; counts: Record<string, number> } | null {
  if (!isObj(v) || typeof v.date !== 'string' || !isObj(v.counts)) return null
  const counts: Record<string, number> = {}
  for (const [k, n] of Object.entries(v.counts)) {
    if (isNum(n) && n >= 0) counts[k] = n
  }
  return { date: v.date, counts }
}

/** منظّفات لكل مفتاح: تعيد القيمة النظيفة أو null إن كانت غير صالحة */
const SANITIZERS: Record<BackupKey, (v: unknown) => unknown | null> = {
  'quran.prefs.v1': cleanPrefs,
  'quran.last.v1': cleanLast,
  'quran.bookmarks.v1': cleanBookmarks,
  'quran.page.v1': cleanPage,
  'quran.notes.v1': cleanNotes,
  'quran.wird.v1': cleanWird,
  'quran.prayer.v1': cleanPrayer,
  'quran.adhkar.v1': cleanAdhkar,
}

/** تجميع بيانات المستخدم الحالية في كائن نسخة احتياطية */
export function createBackup(now = new Date()): BackupFile {
  const data: Partial<Record<BackupKey, unknown>> = {}
  for (const key of BACKUP_KEYS) {
    try {
      const raw = localStorage.getItem(key)
      if (raw == null) continue
      const clean = SANITIZERS[key](JSON.parse(raw))
      if (clean !== null) data[key] = clean
    } catch {
      /* تجاهل */
    }
  }
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), data }
}

/** تحويل النسخة الاحتياطية إلى نص JSON منسّق للتنزيل */
export function exportBackupJson(now = new Date()): string {
  return JSON.stringify(createBackup(now), null, 2)
}

/** اسم ملف النسخة الاحتياطية */
export function backupFileName(now = new Date()): string {
  return `quran-backup-${todayKey(now)}.json`
}

/** التحقق من شكل النسخة الاحتياطية المقروءة من ملف */
export function parseBackup(text: string): ParseResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'invalid-json' }
  }
  if (!isObj(raw) || raw.app !== BACKUP_APP) return { ok: false, error: 'invalid-format' }
  if (raw.version !== BACKUP_VERSION) return { ok: false, error: 'unsupported-version' }
  if (!isObj(raw.data)) return { ok: false, error: 'invalid-format' }
  const data: Partial<Record<BackupKey, unknown>> = {}
  for (const key of BACKUP_KEYS) {
    if (Object.prototype.hasOwnProperty.call(raw.data, key)) data[key] = raw.data[key]
  }
  return {
    ok: true,
    backup: {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : '',
      data,
    },
  }
}

/** استيراد نص النسخة الاحتياطية: يتحقق من الشكل ثم يكتب الأقسام الصالحة فقط */
export function importBackup(text: string): ImportResult {
  const parsed = parseBackup(text)
  if (!parsed.ok) return parsed
  const keys: BackupKey[] = []
  for (const key of BACKUP_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(parsed.backup.data, key)) continue
    const clean = SANITIZERS[key](parsed.backup.data[key])
    if (clean === null) continue
    try {
      localStorage.setItem(key, JSON.stringify(clean))
      keys.push(key)
    } catch {
      /* تجاهل */
    }
  }
  if (keys.length === 0) return { ok: false, error: 'empty' }
  return { ok: true, applied: keys.length, keys }
}
