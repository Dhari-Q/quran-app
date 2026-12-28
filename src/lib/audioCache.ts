import { RECITERS } from './reciters'

/**
 * تنزيل التلاوة الصوتية للاستماع دون اتصال.
 * المخزن مستقل عن نسخة خدمة العمل فلا تُحذف التنزيلات عند تحديث التطبيق.
 */
export const AUDIO_CACHE = 'quran-audio-v1'

export function audioCacheSupported(): boolean {
  return typeof caches !== 'undefined'
}

/** هل الملف مُنزَّل مسبقاً؟ */
export async function isAudioCached(url: string): Promise<boolean> {
  if (!audioCacheSupported()) return false
  try {
    const cache = await caches.open(AUDIO_CACHE)
    return (await cache.match(url)) !== undefined
  } catch {
    return false
  }
}

/** تنزيل ملف تلاوة كامل إلى المخزن المحلي */
export async function downloadAudio(url: string): Promise<void> {
  if (!audioCacheSupported()) throw new Error('cache-unsupported')
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const cache = await caches.open(AUDIO_CACHE)
  // استجابة كاملة (200): تُخزَّن كما هي — cache.put يرفض الأجزاء (206) بطبيعته
  await cache.put(url, res)
}

/** حذف ملف من التنزيلات */
export async function removeAudio(url: string): Promise<boolean> {
  if (!audioCacheSupported()) return false
  try {
    const cache = await caches.open(AUDIO_CACHE)
    return await cache.delete(url)
  } catch {
    return false
  }
}

export interface CachedAudio {
  url: string
  /** اسم الملف المعروض */
  name: string
  /** اسم القارئ إن عُرف من مجلد الرابط */
  reciter: string
  /** الحجم بالبايت (0 إن تعذّر قراءته) */
  size: number
}

/** اسم الملف من آخر مقطع في مسار الرابط */
export function audioFileName(url: string): string {
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean)
    return parts[parts.length - 1] ?? url
  } catch {
    return url
  }
}

/** اسم القارئ إن طابق مسار الرابط مجلد قارئ معروفاً */
export function audioReciterName(url: string): string {
  try {
    const path = new URL(url).pathname
    return RECITERS.find((r) => path.includes(`/${r.folder}/`))?.name ?? ''
  } catch {
    return ''
  }
}

async function entrySize(cache: Cache, req: Request): Promise<number> {
  try {
    const res = await cache.match(req)
    if (!res) return 0
    const len = Number(res.headers.get('content-length'))
    if (Number.isFinite(len) && len > 0) return len
    return (await res.clone().blob()).size
  } catch {
    return 0
  }
}

/** قائمة التنزيلات الصوتية المخزّنة مع أحجامها (مرتّبة بالقارئ ثم الرابط) */
export async function listCachedAudio(): Promise<CachedAudio[]> {
  if (!audioCacheSupported()) return []
  try {
    const cache = await caches.open(AUDIO_CACHE)
    const keys = (await cache.keys()) as unknown as { url: string }[]
    const rows = await Promise.all(
      keys.map(async (req) => {
        const url = req.url
        return {
          url,
          name: audioFileName(url),
          reciter: audioReciterName(url),
          size: await entrySize(cache, req as unknown as Request),
        }
      }),
    )
    rows.sort((a, b) => a.reciter.localeCompare(b.reciter) || a.url.localeCompare(b.url))
    return rows
  } catch {
    return []
  }
}

/** حذف جميع التنزيلات الصوتية — يعيد عدد الملفات المحذوفة */
export async function clearAudioCache(): Promise<number> {
  if (!audioCacheSupported()) return 0
  try {
    const cache = await caches.open(AUDIO_CACHE)
    const keys = await cache.keys()
    await caches.delete(AUDIO_CACHE)
    return keys.length
  } catch {
    return 0
  }
}
