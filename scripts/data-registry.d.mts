/** سجل موحّد لبيانات المصحف (سكربتات الجلب والتدقيق والاختبارات) */
export const TRANSLATIONS: Array<{ slug: string; edition: string }>
export const TRANSLATED_TAFSIRS: Array<{ slug: string; edition: string }>
export const ARABIC_SINGLE_TAFSIRS: string[]
export const TAFSIR_SLUGS: string[]
export const SPLIT_TAFSIRS: string[]
export const REPEAT_MARK: string
export const MISSING_CELL_REPAIRS: Record<string, Record<number, Record<number, string>>>
export const RECITERS: Array<{ slug: string; id: number; folder: string }>
export const EMPTY_WORD_ALLOWLIST: string[]
export const QURAN_EXPECTED: { surahs: number; ayahs: number; pages: number; juz: number }
