import type { PagesData, QuranData, SegmentsData, SurahMeta, TafsirData } from '../types'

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
export const loadSegments = (slug: string, surah: number) =>
  load<SegmentsData>(dataUrl(`seg/${slug}/${surah}.json`))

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
