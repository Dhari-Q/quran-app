/**
 * سجل ترجمات معاني القرآن الكريم — طبعة واحدة موثوقة لكل لغة.
 * يجب أن تطابق هذه القائمة scripts/fetch-translations.mjs (حيث تُنزَّل الملفات).
 */
export interface TranslationDef {
  /** اسم ملف البيانات: public/data/translation-<slug>.json */
  slug: string
  /** معرّف الطبعة في api.alquran.cloud */
  edition: string
  /** رمز اللغة (لسمة lang) */
  code: string
  /** اسم اللغة بلغتها */
  label: string
  /** المترجم أو الجهة */
  author: string
  dir: 'ltr' | 'rtl'
}

export const TRANSLATIONS: TranslationDef[] = [
  { slug: 'en-sahih', edition: 'en.sahih', code: 'en', label: 'English', author: 'Saheeh International', dir: 'ltr' },
  { slug: 'ur-jalandhry', edition: 'ur.jalandhry', code: 'ur', label: 'اردو', author: 'جالندھری', dir: 'rtl' },
  {
    slug: 'bn-muhiuddin',
    edition: 'bn.bengali',
    code: 'bn',
    label: 'বাংলা',
    author: 'Muhiuddin Khan',
    dir: 'ltr',
  },
  {
    slug: 'id-indonesian',
    edition: 'id.indonesian',
    code: 'id',
    label: 'Bahasa Indonesia',
    author: 'Kemenag RI',
    dir: 'ltr',
  },
  {
    slug: 'fr-hamidullah',
    edition: 'fr.hamidullah',
    code: 'fr',
    label: 'Français',
    author: 'Muhammad Hamidullah',
    dir: 'ltr',
  },
  { slug: 'es-cortes', edition: 'es.cortes', code: 'es', label: 'Español', author: 'Julio Cortés', dir: 'ltr' },
  { slug: 'tr-diyanet', edition: 'tr.diyanet', code: 'tr', label: 'Türkçe', author: 'Diyanet İşleri', dir: 'ltr' },
  { slug: 'ru-kuliev', edition: 'ru.kuliev', code: 'ru', label: 'Русский', author: 'Elmir Kuliev', dir: 'ltr' },
  {
    slug: 'ms-basmeih',
    edition: 'ms.basmeih',
    code: 'ms',
    label: 'Bahasa Melayu',
    author: 'Abdullah Basmeih',
    dir: 'ltr',
  },
]

export function getTranslation(slug: string): TranslationDef | null {
  return TRANSLATIONS.find((t) => t.slug === slug) ?? null
}
