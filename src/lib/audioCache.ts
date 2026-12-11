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
