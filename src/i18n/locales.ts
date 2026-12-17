import { AR, EN, type DictKey } from './dict'
import { BN } from './dict/bn'

/**
 * سجل اللغات — نقطة الإضافة الوحيدة لكل لغة جديدة.
 *
 * لإضافة لغة (مثال: إندونيسية):
 *   1) أنشئ `src/i18n/dict/id.ts` يصدّر `EN_id` (نستخدم EN كقالب: كل مفتاح مطلوب)
 *      مكتوباً بالصيغة نفسها: `export const ID: Record<keyof typeof AR, string> = { … }`
 *   2) أضف سطراً واحداً هنا: `{ code: 'id', label: 'Bahasa Indonesia', dir: 'ltr', dict: ID }`
 *   3) شغّل `tsc` — لن يقبل النشر أي مفتاح ناقص.
 *
 * `dir` تحدّد: اتجاه الواجهة، اتجاه قلب الصفحات، وشكل الأرقام (rtl = عربية-هندية).
 */
export interface Locale {
  /** رمز اللغة مثل `en` أو `id` — يُخزَّن في localStorage ويُضبط على <html lang> */
  code: string
  /** الاسم بلغتها نفسها لعرضه في زر التبديل 🌐 */
  label: string
  dir: 'rtl' | 'ltr'
  dict: Record<DictKey, string>
}

export const LOCALES: Locale[] = [
  { code: 'ar', label: 'العربية', dir: 'rtl', dict: AR },
  { code: 'en', label: 'English', dir: 'ltr', dict: EN },
  { code: 'bn', label: 'বাংলা', dir: 'ltr', dict: BN },
]

/** اللغة الحالية أو العربية افتراضياً عند رمز مجهول */
export function getLocale(code: string): Locale {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0]
}

/** اللغة التالية في الدورة (لزر 🌐) */
export function nextLocale(code: string): Locale {
  const i = LOCALES.findIndex((l) => l.code === code)
  return LOCALES[(i + 1) % LOCALES.length]
}

/** هل الرمز لغة مسجّلة فعلاً؟ */
export function isLocale(code: string): boolean {
  return LOCALES.some((l) => l.code === code)
}
