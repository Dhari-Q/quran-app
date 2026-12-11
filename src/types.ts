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

export interface TafsirDef {
  slug: string
  name: string
  full: string
  author: string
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
