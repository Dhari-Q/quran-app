import type { QuranData, TranslationData } from '../types'

const DIACRITIC_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u06DF\u0640]/

/**
 * تطبيع حرف واحد للمطابقة.
 * تُعاد النتيجة كسطرين: نسخة "مع الألفات" ونسخة "بدون الألفات" —
 * لأن النص العثماني يكتب بعض الألفات صغيرة (ٰ) مثل "الرَّحْمَٰنِ"
 * بينما يكتبها المستخدم كبيرة في "القيامة"، فلا تكفي نسخة واحدة.
 */
function normChar(ch: string): { withAlef: string; withoutAlef: string } {
  if (DIACRITIC_RE.test(ch) && ch !== '\u0670') return { withAlef: '', withoutAlef: '' }
  let c = ch
  if (ch === '\u0670') c = 'ا' // الألف الصغيرة المنقوطة = ألف حقيقية
  switch (c) {
    case 'ٱ':
    case 'أ':
    case 'إ':
    case 'آ':
    case 'ا':
      return { withAlef: 'ا', withoutAlef: '' }
    case 'ى':
      return { withAlef: 'ي', withoutAlef: 'ي' }
    case 'ة':
      return { withAlef: 'ه', withoutAlef: 'ه' }
    case 'ؤ':
      return { withAlef: 'و', withoutAlef: 'و' }
    case 'ئ':
      return { withAlef: 'ي', withoutAlef: 'ي' }
    default:
      return { withAlef: c.toLowerCase(), withoutAlef: c.toLowerCase() }
  }
}

export interface IndexedAyah {
  surah: number
  ayah: number
  /** نسخة النص المطبَّع مع الألفات + خريطة المواقع الأصلية */
  norm: string
  map: number[]
  /** نسخة بدون أي ألفات (للتطابق مع الكتابةWITHOUT الألفات الصغيرة) */
  noAlef: string
  noAlefMap: number[]
  text: string
}

let indexCache: IndexedAyah[] | null = null

function buildOne(text: string): {
  norm: string
  map: number[]
  noAlef: string
  noAlefMap: number[]
} {
  let norm = ''
  let noAlef = ''
  const map: number[] = []
  const noAlefMap: number[] = []
  for (let i = 0; i < text.length; i++) {
    const { withAlef, withoutAlef } = normChar(text[i])
    if (withAlef) {
      for (const ch of withAlef) {
        norm += ch
        map.push(i)
      }
    }
    if (withoutAlef) {
      for (const ch of withoutAlef) {
        noAlef += ch
        noAlefMap.push(i)
      }
    }
  }
  return { norm, map, noAlef, noAlefMap }
}

/** بناء فهرس البحث لجميع آيات القرآن (يُبنى مرة واحدة ويُخزَّن) */
export function getSearchIndex(quran: QuranData): IndexedAyah[] {
  if (indexCache) return indexCache
  const out: IndexedAyah[] = []
  for (const s of quran.surahs) {
    for (const a of s.ayahs) {
      const built = buildOne(a.text)
      out.push({ surah: s.number, ayah: a.n, text: a.text, ...built })
    }
  }
  indexCache = out
  return out
}

export interface HitPart {
  text: string
  hit: boolean
}

export interface SearchHit {
  surah: number
  ayah: number
  parts: HitPart[]
}

function normalizeQuery(q: string): { withAlef: string; withoutAlef: string } {
  let withAlef = ''
  let withoutAlef = ''
  for (const ch of q) {
    const n = normChar(ch)
    withAlef += n.withAlef
    withoutAlef += n.withoutAlef
  }
  return { withAlef, withoutAlef }
}

const SNIPPET_BEFORE = 34
const SNIPPET_AFTER = 44

function makeParts(a: IndexedAyah, startIdx: number, endIdx: number, map: number[]): HitPart[] {
  const startOrig = map[startIdx]
  const endOrig = map[endIdx] + 1
  const from = Math.max(0, startOrig - SNIPPET_BEFORE)
  const to = Math.min(a.text.length, endOrig + SNIPPET_AFTER)
  const parts: HitPart[] = []
  if (from > 0) parts.push({ text: '…', hit: false })
  if (startOrig > from) parts.push({ text: a.text.slice(from, startOrig), hit: false })
  parts.push({ text: a.text.slice(startOrig, endOrig), hit: true })
  if (endOrig < to) parts.push({ text: a.text.slice(endOrig, to), hit: false })
  if (to < a.text.length) parts.push({ text: '…', hit: false })
  return parts
}

/**
 * بحث نصي في فهرس (آيات قرآن أو نصوص تفسير) — يتجاهل التشكيل ويوحّد الهمزات،
 * ويعمل مع كتابة ألفات صغيرة/كبيرة على حد سواء.
 * نتيجة واحدة على الأكثر لكل عنصر للتنوع، بحد أقصى `limit`.
 */
export function searchIndex(index: IndexedAyah[], query: string, limit = 200): SearchHit[] {
  const q = normalizeQuery(query.trim())
  const qWith = q.withAlef.trim()
  const qWithout = q.withoutAlef.trim()
  if (qWith.length < 2 && qWithout.length < 2) return []

  const hits: SearchHit[] = []
  for (const a of index) {
    let start = -1
    let end = -1
    let map = a.map

    if (qWith.length >= 2) {
      const i = a.norm.indexOf(qWith)
      if (i >= 0) {
        start = i
        end = i + qWith.length - 1
      }
    }
    // نسخة بدون ألفات — تلتقط الحالات مثل "الرحمن" مقابل "الرَّحْمَٰنِ"
    if (start < 0 && qWithout.length >= 3) {
      const i = a.noAlef.indexOf(qWithout)
      if (i >= 0) {
        start = i
        end = i + qWithout.length - 1
        map = a.noAlefMap
      }
    }
    if (start < 0) continue

    hits.push({
      surah: a.surah,
      ayah: a.ayah,
      parts: makeParts(a, start, end, map),
    })
    if (hits.length >= limit) break
  }
  return hits
}

/** بحث نصي في القرآن كاملاً */
export function searchQuran(index: IndexedAyah[], query: string, limit = 200): SearchHit[] {
  return searchIndex(index, query, limit)
}

/**
 * بناء فهرس بحث لنصوص تفسير (مفتاح = رقم السورة، القيمة = مصفوفة نصوص الآيات).
 * يُتخطّى النص الفارغ والنصوص البديلة (skipTexts) كي لا تظهر نتائج بلا معنى.
 */
export function indexTafsir(data: Record<string, string[]>, skipTexts?: Set<string>): IndexedAyah[] {
  const out: IndexedAyah[] = []
  for (const [key, arr] of Object.entries(data)) {
    const surah = Number(key)
    if (!Number.isInteger(surah) || !Array.isArray(arr)) continue
    for (let i = 0; i < arr.length; i++) {
      const text = (arr[i] ?? '').trim()
      if (!text || skipTexts?.has(text)) continue
      out.push({ surah, ayah: i + 1, text, ...buildOne(text) })
    }
  }
  return out
}

/** بناء فهرس بحث لترجمة معاني القرآن (بنية الملفات مطابقة لبيانات التفسير) */
export function indexTranslation(data: TranslationData): IndexedAyah[] {
  return indexTafsir(data)
}

export type SearchHitWithSlug = SearchHit & { transSlug?: string }

/**
 * البحث في عدة ترجمات ودمج النتائج: ترتيبها بحسب السورة ثم الآية ثم ترتيب اللغات،
 * مع حد أقصى 60 نتيجة لكل ترجمة و200 نتيجة إجمالاً.
 */
export function searchTranslationIndexes(
  entries: { slug: string; index: IndexedAyah[] }[],
  query: string,
  order: string[],
  limit = 200,
): SearchHitWithSlug[] {
  const rank = new Map(order.map((slug, i) => [slug, i]))
  const merged: SearchHitWithSlug[] = []
  for (const { slug, index } of entries) {
    for (const h of searchIndex(index, query, 60)) merged.push({ ...h, transSlug: slug })
  }
  merged.sort(
    (a, b) =>
      a.surah - b.surah || a.ayah - b.ayah || (rank.get(a.transSlug ?? '') ?? 0) - (rank.get(b.transSlug ?? '') ?? 0),
  )
  return merged.slice(0, limit)
}
