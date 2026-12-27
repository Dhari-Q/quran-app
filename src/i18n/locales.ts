import { AR, EN, type DictKey } from './dict'
import { BN } from './dict/bn'
import { ID } from './dict/id'

/**
 * سجل اللغات — نقطة الإضافة الوحيدة لكل لغة جديدة.
 *
 * لإضافة لغة (مثال: أردية):
 *   1) أنشئ `src/i18n/dict/id.ts` يصدّر قاموساً بالصيغة:
 *      `export const ID: Partial<Record<DictKey, string>> = { … }`
 *      (يمكن البدء بترجمة ما تستطيعه؛ أي مفتاح ناقص يعود تلقائياً إلى الإنجليزية ثم العربية)
 *   2) أضف سطراً واحداً هنا: `{ code: 'id', label: 'Bahasa Indonesia', dir: 'ltr', dict: ID }`
 *   3) شغّل `tsc` — يتحقق من أنواع المفاتيح، ويكتمل النقص بالاحتياطي.
 *
 * `dir` تحدّد: اتجاه الواجهة، اتجاه قلب الصفحات، وشكل الأرقام (rtl = عربية-هندية).
 */
export interface Locale {
  /** رمز اللغة مثل `en` أو `id` — يُخزَّن في localStorage ويُضبط على <html lang> */
  code: string
  /** الاسم بلغتها نفسها لعرضه في قائمة اللغة 🌐 */
  label: string
  dir: 'rtl' | 'ltr'
  /** قاموس جزئي مسموح: المفاتيح الناقصة تُترجم من الإنجليزية ثم العربية */
  dict: Partial<Record<DictKey, string>>
}

export const LOCALES: Locale[] = [
  { code: 'ar', label: 'العربية', dir: 'rtl', dict: AR },
  { code: 'en', label: 'English', dir: 'ltr', dict: EN },
  { code: 'id', label: 'Bahasa Indonesia', dir: 'ltr', dict: ID },
  { code: 'bn', label: 'বাংলা', dir: 'ltr', dict: BN },
]

/** نص المفتاح في اللغة الحالية، ثم الإنجليزية، ثم العربية (احتياطي للترجمات الجزئية) */
export function translate(locale: Locale, key: DictKey): string {
  return locale.dict[key] ?? EN[key] ?? AR[key]
}

/** اللغة الحالية أو العربية افتراضياً عند رمز مجهول */
export function getLocale(code: string): Locale {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0]
}

/** هل الرمز لغة مسجّلة فعلاً؟ */
export function isLocale(code: string): boolean {
  return LOCALES.some((l) => l.code === code)
}
