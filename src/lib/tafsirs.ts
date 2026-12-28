import type { TafsirDef } from '../types'

/**
 * سجل التفاسير — تفاسير أهل السنة والجماعة (العربية) ثم ترجماتها الكاملة.
 *
 * ترجمات التفاسير المتاحة كاملة ومنشورة بشروط QuranEnc (QuranEnc terms):
 * - «التفسير المختصر» (Al-Mukhtasar) — مركز تفسير للدراسات القرآنية — بسبع لغات.
 * - «تيسير الكريم الرحمن» للسعدي — بترجماته الكاملة (الأردية والإندونيسية والتركية والروسية).
 * لا توجد ترجمات كاملة منشورة بشروط مفتوحة للتفاسير التراثية الثمانية نفسها،
 * لذا لم تُستخدم ترجمات آلية ولا ناقصة. يجب أن تطابق قائمة الترجمات
 * scripts/fetch-translated-tafsirs.mjs.
 */
export const TAFSIRS: TafsirDef[] = [
  {
    slug: 'ibnkathir',
    name: 'ابن كثير',
    full: 'تفسير ابن كثير',
    author: 'إسماعيل بن عمر بن كثير',
    lang: 'ar',
    dir: 'rtl',
  },
  {
    slug: 'saadi',
    name: 'السعدي',
    full: 'تيسير الكريم الرحمن',
    author: 'عبد الرحمن بن ناصر السعدي',
    lang: 'ar',
    dir: 'rtl',
  },
  {
    slug: 'muyassar',
    name: 'الميسر',
    full: 'التفسير الميسر',
    author: 'مجمع الملك فهد',
    lang: 'ar',
    dir: 'rtl',
  },
  {
    slug: 'tabari',
    name: 'الطبري',
    full: 'جامع البيان',
    author: 'ابن جرير الطبري',
    lang: 'ar',
    dir: 'rtl',
  },
  {
    slug: 'qurtubi',
    name: 'القرطبي',
    full: 'الجامع لأحكام القرآن',
    author: 'أبو عبد الله القرطبي',
    lang: 'ar',
    dir: 'rtl',
  },
  {
    slug: 'jalalayn',
    name: 'الجلاليين',
    full: 'تفسير الجلالين',
    author: 'المحلي والسيوطي',
    lang: 'ar',
    dir: 'rtl',
  },
  { slug: 'baghawi', name: 'البغوي', full: 'معالم التنزيل', author: 'البغوي', lang: 'ar', dir: 'rtl' },
  {
    slug: 'waseet',
    name: 'الوسيط',
    full: 'التفسير الوسيط',
    author: 'وهبة الزحيلي',
    lang: 'ar',
    dir: 'rtl',
  },

  // التفسير المختصر — سبع لغات
  {
    slug: 'mukhtasar-en',
    name: 'المختصر · English',
    full: 'التفسير المختصر — English',
    author: 'مركز تفسير للدراسات القرآنية',
    lang: 'en',
    dir: 'ltr',
  },
  {
    slug: 'mukhtasar-fr',
    name: 'المختصر · Français',
    full: 'التفسير المختصر — Français',
    author: 'مركز تفسير للدراسات القرآنية',
    lang: 'fr',
    dir: 'ltr',
  },
  {
    slug: 'mukhtasar-es',
    name: 'المختصر · Español',
    full: 'التفسير المختصر — Español',
    author: 'مركز تفسير للدراسات القرآنية',
    lang: 'es',
    dir: 'ltr',
  },
  {
    slug: 'mukhtasar-id',
    name: 'المختصر · Bahasa Indonesia',
    full: 'التفسير المختصر — Bahasa Indonesia',
    author: 'مركز تفسير للدراسات القرآنية',
    lang: 'id',
    dir: 'ltr',
  },
  {
    slug: 'mukhtasar-bn',
    name: 'المختصر · বাংলা',
    full: 'التفسير المختصر — বাংলা',
    author: 'مركز تفسير للدراسات القرآنية',
    lang: 'bn',
    dir: 'ltr',
  },
  {
    slug: 'mukhtasar-tr',
    name: 'المختصر · Türkçe',
    full: 'التفسير المختصر — Türkçe',
    author: 'مركز تفسير للدراسات القرآنية',
    lang: 'tr',
    dir: 'ltr',
  },
  {
    slug: 'mukhtasar-ru',
    name: 'المختصر · Русский',
    full: 'التفسير المختصر — Русский',
    author: 'مركز تفسير للدراسات القرآنية',
    lang: 'ru',
    dir: 'ltr',
  },

  // تيسير الكريم الرحمن للسعدي — ترجماته الكاملة
  {
    slug: 'saadi-ur',
    name: 'السعدي · اردو',
    full: 'تيسير الكريم الرحمن — اردو',
    author: 'عبد الرحمن بن ناصر السعدي',
    lang: 'ur',
    dir: 'rtl',
  },
  {
    slug: 'saadi-id',
    name: 'السعدي · Bahasa Indonesia',
    full: 'تيسير الكريم الرحمن — Bahasa Indonesia',
    author: 'عبد الرحمن بن ناصر السعدي',
    lang: 'id',
    dir: 'ltr',
  },
  {
    slug: 'saadi-tr',
    name: 'السعدي · Türkçe',
    full: 'تيسير الكريم الرحمن — Türkçe',
    author: 'عبد الرحمن بن ناصر السعدي',
    lang: 'tr',
    dir: 'ltr',
  },
  {
    slug: 'saadi-ru',
    name: 'السعدي · Русский',
    full: 'تيسير الكريم الرحمن — Русский',
    author: 'عبد الرحمن بن ناصر السعدي',
    lang: 'ru',
    dir: 'ltr',
  },
]

export const ARABIC_TAFSIRS = TAFSIRS.filter((t) => t.lang === 'ar')
export const TRANSLATED_TAFSIRS = TAFSIRS.filter((t) => t.lang !== 'ar')

export function getTafsir(slug: string): TafsirDef | null {
  return TAFSIRS.find((t) => t.slug === slug) ?? null
}
