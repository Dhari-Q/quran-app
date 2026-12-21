import type { PagesData, QuranData, SegmentsData, SurahMeta, TafsirData, TranslationData } from '../types'

/** نص بديل للآيات التي لم يُفرَد لها تفسير مستقل في كتب التفاسير المقسّمة */
export const TAFSIR_MISSING = 'لم يُفرَّد لهذه الآية تفسير مستقل في هذا الكتاب؛ ورد ضمن ما قبلها.'

/** التفاسير الكبرى المخزّنة مقسّمة لكل سورة تحت data/tafsir/<slug>/<n>.json وتُجلب عند الحاجة فقط */
const SPLIT_TAFSIRS = new Set(['tabari', 'qurtubi'])

export function isSplitTafsir(slug: string): boolean {
  return SPLIT_TAFSIRS.has(slug)
}

const cache = new Map<string, Promise<unknown>>()

/** مسار الجذر — '/' في التطوير و'/quran-app/' على GitHub Pages */
const BASE = import.meta.env.BASE_URL
const dataUrl = (path: string) => `${BASE}data/${path}`

function load<T>(url: string): Promise<T> {
  let p = cache.get(url) as Promise<T> | undefined
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`فشل تحميل ${url} (${r.status})`)
      return r.json() as Promise<T>
    })
    cache.set(url, p)
  }
  return p
}

export const loadQuran = () => load<QuranData>(dataUrl('quran.json'))
export const loadSurahs = () => load<SurahMeta[]>(dataUrl('surahs.json'))
export const loadTafsir = (slug: string) => load<TafsirData>(dataUrl(`tafsir-${slug}.json`))
export const loadPages = () => load<PagesData>(dataUrl('pages.json'))
/** توقيتات كلمات التلاوة لسورة (لتمييز الكلمات أثناء التشغيل) */
export const loadSegments = (slug: string, surah: number) => load<SegmentsData>(dataUrl(`seg/${slug}/${surah}.json`))
/** ترجمة معاني القرآن (تُحمَّل عند اختيارها فقط) */
export const loadTranslation = (slug: string) => load<TranslationData>(dataUrl(`translation-${slug}.json`))

/** تفسير آية واحدة من سورة — للتفاسير الكبرى المقسّمة يُجلب ملف السورة فقط */
export function loadTafsirSurah(slug: string, surah: number): Promise<string[]> {
  if (isSplitTafsir(slug)) return load<string[]>(dataUrl(`tafsir/${slug}/${surah}.json`))
  return loadTafsir(slug).then((d) => d[String(surah)] ?? [])
}

/**
 * تحميل تفسير كامل (للبحث الداخلي) — للتفاسير القديمة ملف واحد،
 * وللمقسّمة تُجلب ملفات السور الـ١١٤ تدريجياً (٨ بالتوازي) مع إبلاغ التقدّم.
 */
export function loadTafsirAll(slug: string, onProgress?: (done: number) => void): Promise<TafsirData> {
  if (!isSplitTafsir(slug)) return loadTafsir(slug)
  const key = `tafsir-all:${slug}`
  const cached = cache.get(key) as Promise<TafsirData> | undefined
  if (cached) return cached
  const p = (async () => {
    const out: TafsirData = {}
    let next = 1
    let done = 0
    const worker = async () => {
      while (next <= 114) {
        const n = next++
        out[String(n)] = await load<string[]>(dataUrl(`tafsir/${slug}/${n}.json`))
        done++
        onProgress?.(done)
      }
    }
    await Promise.all(Array.from({ length: 8 }, worker))
    return out
  })()
  cache.set(key, p)
  p.catch(() => cache.delete(key))
  return p
}

/** الترقيم العالمي (1..6236) → [سورة، آية] */
export function fromGlobal(g: number, all: SurahMeta[]): { s: number; a: number } | null {
  if (g < 1 || g > 6236) return null
  let acc = 0
  for (const m of all) {
    if (g <= acc + m.numberOfAyahs) return { s: m.number, a: g - acc }
    acc += m.numberOfAyahs
  }
  return null
}

/** رقم الصفحة التي تقع فيها الآية (استعلام خفيف عبر أول/آخر مفتاح) */
export function pageOfAyah(pages: PagesData, surah: number, ayah: number): number {
  const key = surah * 1000 + ayah
  const hit = pages.pages.find((p) => key >= p.first && key <= p.last)
  return hit?.n ?? 1
}

/** الترقيم العالمي للآية (1..6236) المستخدم في روابط التلاوة */
export function globalAyahNumber(surah: SurahMeta, ayah: number, all: SurahMeta[]): number {
  let total = 0
  for (const s of all) {
    if (s.number === surah.number) return total + ayah
    total += s.numberOfAyahs
  }
  return total + ayah
}
