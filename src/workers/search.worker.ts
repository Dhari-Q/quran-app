/**
 * عامل البحث في الخلفية: يبني فهارس القرآن والتفاسير والترجمات ويجيب عن الاستعلامات
 * بعيداً عن خيط الواجهة كي تبقى الكتابة والتنقل سلسة.
 */
import {
  getSearchIndex,
  indexTafsir,
  indexTranslation,
  searchIndex,
  searchQuran,
  searchTranslationIndexes,
  type IndexedAyah,
} from '../lib/search'
import type { WorkerReply, WorkerRequest } from '../lib/searchEngine'

let quranIndex: IndexedAyah[] | null = null
const tafsirIndexes = new Map<string, IndexedAyah[]>()
const transIndexes = new Map<string, IndexedAyah[]>()

const post = (msg: WorkerReply) => (self as unknown as { postMessage(m: WorkerReply): void }).postMessage(msg)

function handle(msg: WorkerRequest): WorkerReply {
  switch (msg.op) {
    case 'build-quran':
      quranIndex = getSearchIndex(msg.quran)
      return { id: msg.id, ok: true }
    case 'build-tafsir':
      if (!tafsirIndexes.has(msg.slug)) {
        tafsirIndexes.set(msg.slug, indexTafsir(msg.data, new Set(msg.skip)))
      }
      return { id: msg.id, ok: true }
    case 'build-translation':
      if (!transIndexes.has(msg.slug)) {
        transIndexes.set(msg.slug, indexTranslation(msg.data))
      }
      return { id: msg.id, ok: true }
    case 'search-quran': {
      if (!quranIndex) throw new Error('quran-index-not-ready')
      return { id: msg.id, ok: true, hits: searchQuran(quranIndex, msg.query) }
    }
    case 'search-tafsir': {
      const idx = tafsirIndexes.get(msg.slug)
      if (!idx) throw new Error('tafsir-index-not-ready')
      return { id: msg.id, ok: true, hits: searchIndex(idx, msg.query) }
    }
    case 'search-translation': {
      const idx = transIndexes.get(msg.slug)
      if (!idx) throw new Error('translation-index-not-ready')
      return {
        id: msg.id,
        ok: true,
        hits: searchIndex(idx, msg.query).map((h) => ({ ...h, transSlug: msg.slug })),
      }
    }
    case 'search-all-translations': {
      const entries: { slug: string; index: IndexedAyah[] }[] = []
      for (const slug of msg.order) {
        const idx = transIndexes.get(slug)
        if (idx) entries.push({ slug, index: idx })
      }
      return {
        id: msg.id,
        ok: true,
        hits: searchTranslationIndexes(entries, msg.query, msg.order),
      }
    }
  }
}

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const msg = e.data
  try {
    post(handle(msg))
  } catch (err) {
    post({ id: msg.id, ok: false, error: err instanceof Error ? err.message : String(err) })
  }
}
