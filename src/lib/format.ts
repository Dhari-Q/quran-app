import { getDir } from '../i18n/lang'

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

/** تحويل الرقم إلى أرقام عربية-هندية (تبقى غربية عند واجهة LTR) */
export function ar(n: number | string): string {
  const s = String(n)
  if (getDir() === 'ltr') return s
  return s.replace(/\d/g, (d) => AR_DIGITS[Number(d)])
}

/** السور التي تُعرض بسم الله في ترويستها (عدا الفاتحة و التوبة) */
export function hasBasmalaBanner(surahNumber: number): boolean {
  return surahNumber !== 1 && surahNumber !== 9
}

const DIACRITICS_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u06DF\u0640]/

/**
 * إزالة البسملة المكرّرة من بداية الآية الأولى (عند عرضها في الترويستها).
 * تتم المطابقة بعد إزالة التشكيل لأن ترتيب الحركات يختلف بين النسخ.
 */
export function stripBasmala(text: string, surahNumber: number, ayahN: number): string {
  if (ayahN !== 1 || !hasBasmalaBanner(surahNumber)) return text
  const plain = 'بسم الله الرحمن الرحيم'
  let pi = 0
  let end = -1
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (DIACRITICS_RE.test(c)) continue
    const n = c === 'ٱ' ? 'ا' : c
    if (n !== plain[pi]) return text
    pi++
    if (pi === plain.length) {
      end = i + 1
      break
    }
  }
  if (end < 0) return text
  // تخطي أي علامات تشكيل أو مسافات متبقية بعد البسملة
  while (end < text.length && (text[end] === ' ' || DIACRITICS_RE.test(text[end]))) end++
  return text.slice(end)
}

/** أرقام الآيات التي تسجد فيها القرآن: "سورة:آية" */
export const SAJDAH = new Set([
  '7:206',
  '13:15',
  '16:50',
  '17:109',
  '19:58',
  '22:18',
  '22:77',
  '25:60',
  '27:26',
  '32:15',
  '38:24',
  '41:38',
  '53:62',
  '84:21',
  '96:16',
])

export function isSajdah(surah: number, ayah: number): boolean {
  return SAJDAH.has(`${surah}:${ayah}`)
}

/** تنسيق حجم بالبايت للعرض (B / KB / MB / GB) */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  const digits = unit === 0 || value >= 100 ? 0 : value >= 10 ? 1 : 2
  return `${value.toFixed(digits)} ${units[unit]}`
}

/** تطبيع نص السورة للبحث (إزالة التشكيل و"سورة" وتوحيد الحالة) */
export function normalizeForSearch(s: string): string {
  return s
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u06DF\u0640]/g, '')
    .replace(/^سورة\s*/, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim()
}

export function surahSearchText(meta: {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
}): string {
  return normalizeForSearch(`${meta.name} ${meta.englishName} ${meta.englishNameTranslation} ${meta.number}`)
}
