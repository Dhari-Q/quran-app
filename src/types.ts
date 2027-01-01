export interface Ayah {
  n: number
  text: string
}

export interface Surah {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: 'Meccan' | 'Medinan'
  ayahs: Ayah[]
}

export interface SurahMeta {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: 'Meccan' | 'Medinan'
}

export interface QuranData {
  totalAyahs: number
  surahs: Surah[]
}

/** مفاتيح = رقم السورة (نص)، القيمة = نص التفسير لكل آية بالترتيب */
export type TafsirData = Record<string, string[]>

/** ترجمة معاني القرآن: مفاتيح = رقم السورة (نص)، القيمة = نصوص الترجمة لكل آية */
export type TranslationData = TafsirData

export interface TafsirDef {
  slug: string
  /** اسم مختصر للاختيار */
  name: string
  /** الاسم الكامل (مع لغة الترجمة إن كانت مترجمة) */
  full: string
  author: string
  /** رمز لغة نص التفسير (ar للعربية) */
  lang: string
  /** اتجاه نص التفسير */
  dir: 'ltr' | 'rtl'
}

export interface Bookmark {
  surah: number
  ayah: number
  ts: number
}

export interface Prefs {
  tafsir: string
  fontSize: number
  reciter: string
  /** تكرار الآية أثناء التسميع: 1 | 3 | 5 أو 0 = ∞ (صفر لأن Infinity لا يُحفظ في JSON) */
  repeat: number
  /** سرعة التلاوة (0.75 | 1 | 1.25 | 1.5 | 2) */
  rate: number
  /** ترجمة معاني القرآن المختارة (slug من TRANSLATIONS) أو '' = بدون */
  translation: string
  /** مظهر القراءة: الليلي الفاخر (الافتراضي) أو الورقي المريح */
  theme: 'night' | 'paper'
}

/** ملاحظة شخصية على آية */
export interface Note {
  surah: number
  ayah: number
  text: string
  ts: number
}

/** الورد اليومي وخطة الختمة — pages: تاريخ اليوم → الصفحات المقروءة فيه */
export interface WirdData {
  /** أيام الختمة: 0 = بلا خطة · 30 · 60 · 90 */
  plan: number
  /** تاريخ بداية الخطة YYYY-MM-DD */
  start: string
  pages: Record<string, number[]>
}

/** إعدادات أوقات الصلاة والقبلة */
export interface PrayerPrefs {
  /** طريقة الحساب (مفاتيح adhan) */
  method: string
  lat: number | null
  lng: number | null
  /** تنبيه دخول الوقت عبر إشعارات المتصفح */
  notify: boolean
}

/** صفحة من صفحات المصحف القياسي (٦٠٤) — ayahs: [رقم السورة، رقم الآية] */
export interface MushafPage {
  n: number
  juz: number
  /** أصغر مفتاح (سورة*1000+آية) في الصفحة */
  first: number
  /** أكبر مفتاح في الصفحة */
  last: number
  ayahs: [number, number][]
}

export interface PagesData {
  count: number
  spanning: number
  pages: MushafPage[]
}

/** توقيت آية واحدة: [بداية الآية بالمللي، نهاية الآية بالمللي، [[رقم الكلمة، بداية، نهاية], ...]] */
export type AyahTiming = [number, number, [number, number, number][]]

/** توقيتات كلمات تلاوة سورة كاملة (ملفات /data/seg) */
export interface SegmentsData {
  /** رابط ملف الصوت الكامل للسورة */
  u: string
  /** مرتّبة حسب رقم الآية: الفهرس 0 = الآية الأولى */
  v: AyahTiming[]
}
