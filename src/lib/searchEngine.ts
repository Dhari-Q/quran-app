import {
  getSearchIndex,
  indexTafsir,
  indexTranslation,
  searchIndex,
  searchQuran,
  searchTranslationIndexes,
  type IndexedAyah,
  type SearchHit,
} from './search'
import type { QuranData, TafsirData, TranslationData } from '../types'

export type ResultHit = SearchHit & { transSlug?: string }

/** رسائل الصفحة → العامل (بحث في الخلفية) */
export type WorkerRequest =
  | { id: number; op: 'build-quran'; quran: QuranData }
  | { id: number; op: 'build-tafsir'; slug: string; data: TafsirData; skip: string[] }
  | { id: number; op: 'build-translation'; slug: string; data: TranslationData }
  | { id: number; op: 'search-quran'; query: string }
  | { id: number; op: 'search-tafsir'; slug: string; query: string }
  | { id: number; op: 'search-translation'; slug: string; query: string }
  | { id: number; op: 'search-all-translations'; query: string; order: string[] }

export interface WorkerReply {
  id: number
  ok: boolean
  hits?: ResultHit[]
  error?: string
}

/**
 * محرّك البحث: يبني الفهارس ويجري البحث في Web Worker (خلفية) كي لا تتجمّد الواجهة،
 * مع مسار متزامن بديل إن لم يدعم المتصفح العمال (أو في بيئة الاختبار).
 */
export class SearchEngine {
  private worker: Worker | null = null
  private seq = 0
  private pending = new Map<number, { resolve: (r: WorkerReply) => void; reject: (e: Error) => void }>()
  private quranSync: IndexedAyah[] | null = null
  private tafsirSync = new Map<string, IndexedAyah[]>()
  private transSync = new Map<string, IndexedAyah[]>()

  constructor() {
    if (typeof Worker === 'undefined') return
    try {
      const w = new Worker(new URL('../workers/search.worker.ts', import.meta.url), { type: 'module' })
      w.onmessage = (e: MessageEvent<WorkerReply>) => {
        const reply = e.data
        const p = this.pending.get(reply.id)
        if (!p) return
        this.pending.delete(reply.id)
        if (reply.ok) p.resolve(reply)
        else p.reject(new Error(reply.error ?? 'search-worker-error'))
      }
      w.onerror = () => {
        const err = new Error('search-worker-failed')
        for (const p of this.pending.values()) p.reject(err)
        this.pending.clear()
      }
      this.worker = w
    } catch {
      this.worker = null
    }
  }

  private call(build: (id: number) => WorkerRequest): Promise<WorkerReply> {
    const w = this.worker
    if (!w) return Promise.reject(new Error('search-worker-unavailable'))
    const id = ++this.seq
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      try {
        w.postMessage(build(id))
      } catch (e) {
        this.pending.delete(id)
        reject(e instanceof Error ? e : new Error(String(e)))
      }
    })
  }

  async buildQuran(quran: QuranData): Promise<void> {
    if (!this.worker) {
      this.quranSync = getSearchIndex(quran)
      return
    }
    await this.call((id) => ({ id, op: 'build-quran', quran }))
  }

  async buildTafsir(slug: string, data: TafsirData, skip: string[]): Promise<void> {
    if (!this.worker) {
      if (!this.tafsirSync.has(slug)) this.tafsirSync.set(slug, indexTafsir(data, new Set(skip)))
      return
    }
    await this.call((id) => ({ id, op: 'build-tafsir', slug, data, skip }))
  }

  async buildTranslation(slug: string, data: TranslationData): Promise<void> {
    if (!this.worker) {
      if (!this.transSync.has(slug)) this.transSync.set(slug, indexTranslation(data))
      return
    }
    await this.call((id) => ({ id, op: 'build-translation', slug, data }))
  }

  async searchQuran(query: string): Promise<ResultHit[]> {
    if (!this.worker) return this.quranSync ? searchQuran(this.quranSync, query) : []
    return (await this.call((id) => ({ id, op: 'search-quran', query }))).hits ?? []
  }

  async searchTafsir(slug: string, query: string): Promise<ResultHit[]> {
    if (!this.worker) {
      const idx = this.tafsirSync.get(slug)
      return idx ? searchIndex(idx, query) : []
    }
    return (await this.call((id) => ({ id, op: 'search-tafsir', slug, query }))).hits ?? []
  }

  async searchTranslation(slug: string, query: string): Promise<ResultHit[]> {
    if (!this.worker) {
      const idx = this.transSync.get(slug)
      return idx ? searchIndex(idx, query).map((h) => ({ ...h, transSlug: slug })) : []
    }
    return (await this.call((id) => ({ id, op: 'search-translation', slug, query }))).hits ?? []
  }

  async searchAllTranslations(order: string[], query: string): Promise<ResultHit[]> {
    if (!this.worker) {
      const entries: { slug: string; index: IndexedAyah[] }[] = []
      for (const slug of order) {
        const index = this.transSync.get(slug)
        if (index) entries.push({ slug, index })
      }
      return searchTranslationIndexes(entries, query, order)
    }
    return (await this.call((id) => ({ id, op: 'search-all-translations', query, order }))).hits ?? []
  }

  /** إيقاف العامل (عند مغادرة صفحة البحث) */
  dispose(): void {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
    const err = new Error('search-engine-disposed')
    for (const p of this.pending.values()) p.reject(err)
    this.pending.clear()
  }
}
