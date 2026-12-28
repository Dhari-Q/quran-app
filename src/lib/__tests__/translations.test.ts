import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTranslation, TRANSLATIONS } from '../translations'
import { expandTafsirRepeats, isSplitTafsir, TAFSIR_MISSING, TAFSIR_REPEAT } from '../data'
import { TAFSIRS, TRANSLATED_TAFSIRS } from '../tafsirs'
import { RECITERS } from '../../components/AudioPlayer'
import { TRANSLATIONS as FETCH_TRANSLATIONS } from '../../../scripts/fetch-translations.mjs'
import { REPEAT_MARK, TRANSLATED_TAFSIRS as FETCH_TAFSIRS } from '../../../scripts/fetch-translated-tafsirs.mjs'

const PUBLIC = resolve(process.cwd(), 'public/data')
const readJson = (file: string) => JSON.parse(readFileSync(file, 'utf8'))

describe('translations registry', () => {
  it('lists 9 unique trusted editions', () => {
    expect(TRANSLATIONS).toHaveLength(9)
    expect(new Set(TRANSLATIONS.map((t) => t.slug)).size).toBe(9)
    expect(new Set(TRANSLATIONS.map((t) => t.edition)).size).toBe(9)
    expect(TRANSLATIONS.map((t) => t.code)).toEqual(['en', 'ur', 'bn', 'id', 'fr', 'es', 'tr', 'ru', 'ms'])
    for (const tr of TRANSLATIONS) {
      expect(tr.label.length).toBeGreaterThan(0)
      expect(tr.author.length).toBeGreaterThan(0)
      expect(['ltr', 'rtl']).toContain(tr.dir)
      expect(getTranslation(tr.slug)).toBe(tr)
    }
    expect(getTranslation('')).toBeNull()
    expect(getTranslation('xx-unknown')).toBeNull()
  })

  it('matches the download script registry', () => {
    expect(FETCH_TRANSLATIONS.map((t: { slug: string }) => t.slug)).toEqual(TRANSLATIONS.map((t) => t.slug))
    expect(FETCH_TRANSLATIONS.map((t: { edition: string }) => t.edition)).toEqual(TRANSLATIONS.map((t) => t.edition))
  })

  it('ships a complete data file for every translation (114 surahs, 6236 ayahs)', () => {
    for (const tr of TRANSLATIONS) {
      const file = resolve(PUBLIC, `translation-${tr.slug}.json`)
      expect(existsSync(file), file).toBe(true)
      const data = readJson(file) as Record<string, string[]>
      let ayahs = 0
      let nonEmpty = 0
      for (let s = 1; s <= 114; s++) {
        const arr = data[String(s)]
        expect(Array.isArray(arr), `${tr.slug} surah ${s}`).toBe(true)
        ayahs += arr.length
        nonEmpty += arr.filter((x) => typeof x === 'string' && x.trim().length > 0).length
      }
      expect(ayahs, tr.slug).toBe(6236)
      expect(nonEmpty, tr.slug).toBe(6236)
    }
  })
})

describe('data catalog', () => {
  it('registers 19 tafsirs (8 Arabic + 11 translated), 10 reciters, and split tafsir flags', () => {
    expect(TAFSIRS).toHaveLength(19)
    expect(new Set(TAFSIRS.map((t) => t.slug)).size).toBe(19)
    expect(TAFSIRS.filter((t) => t.lang === 'ar')).toHaveLength(8)
    expect(TRANSLATED_TAFSIRS).toHaveLength(11)
    for (const tf of TAFSIRS) {
      expect(['rtl', 'ltr']).toContain(tf.dir)
      if (tf.lang === 'ar') expect(tf.dir).toBe('rtl')
      else expect(tf.dir).toBe(tf.lang === 'ur' ? 'rtl' : 'ltr')
    }
    expect(TAFSIRS.filter((t) => isSplitTafsir(t.slug)).map((t) => t.slug)).toEqual([
      'tabari',
      'qurtubi',
      ...TRANSLATED_TAFSIRS.map((t) => t.slug),
    ])
    expect(RECITERS).toHaveLength(10)
    expect(new Set(RECITERS.map((r) => r.id)).size).toBe(10)
    expect(new Set(RECITERS.map((r) => r.slug)).size).toBe(10)
  })

  it('ships 114 word-timing files for every reciter with the right ayah count', () => {
    const quran = readJson(resolve(PUBLIC, 'quran.json')) as { surahs: Array<{ numberOfAyahs: number }> }
    for (const rec of RECITERS) {
      for (let s = 1; s <= 114; s++) {
        const file = resolve(PUBLIC, 'seg', rec.slug, `${s}.json`)
        expect(existsSync(file), file).toBe(true)
        const data = readJson(file) as { u: string; v: unknown[] }
        expect(data.u.startsWith('https://'), `${rec.slug}/${s}`).toBe(true)
        expect(data.v, `${rec.slug}/${s}`).toHaveLength(quran.surahs[s - 1].numberOfAyahs)
      }
    }
  })

  it('matches the translated-tafsir download script registry', () => {
    expect(FETCH_TAFSIRS.map((t: { slug: string }) => t.slug)).toEqual(TRANSLATED_TAFSIRS.map((t) => t.slug))
    expect(REPEAT_MARK).toBe(TAFSIR_REPEAT)
  })

  it('expandTafsirRepeats restores consecutive repeat markers', () => {
    expect(expandTafsirRepeats(['a', 'b', 'b', 'c'])).toEqual(['a', 'b', 'b', 'c'])
    expect(expandTafsirRepeats(['a', '↩', '↩', 'b', '↩'])).toEqual(['a', 'a', 'a', 'b', 'b'])
    expect(expandTafsirRepeats(['↩', 'x'])).toEqual(['', 'x'])
  })

  it('ships complete translated tafsir files (114 surahs, matching ayah counts, non-empty text)', () => {
    const quran = readJson(resolve(PUBLIC, 'quran.json')) as { surahs: Array<{ numberOfAyahs: number }> }
    const counts = quran.surahs.map((s) => s.numberOfAyahs)
    expect(counts).toHaveLength(114)
    for (const tf of TRANSLATED_TAFSIRS) {
      let real = 0
      let empty = 0
      let folded = 0
      for (let s = 1; s <= 114; s++) {
        const file = resolve(PUBLIC, 'tafsir', tf.slug, `${s}.json`)
        expect(existsSync(file), file).toBe(true)
        const raw = readJson(file) as string[]
        expect(Array.isArray(raw), `${tf.slug}/${s}`).toBe(true)
        expect(raw, `${tf.slug}/${s}`).toHaveLength(counts[s - 1])
        folded += raw.filter((x) => x === TAFSIR_REPEAT).length
        const arr = expandTafsirRepeats(raw)
        expect(arr).toHaveLength(counts[s - 1])
        real += arr.filter((x) => x.trim().length > 0).length
        empty += arr.filter((x) => x.trim().length === 0).length
      }
      expect(real + empty, tf.slug).toBe(6236)
      expect(real, tf.slug).toBeGreaterThan(6200)
      expect(empty, tf.slug).toBeLessThanOrEqual(5)
      expect(folded, tf.slug).toBeGreaterThan(0)
    }
  })

  it('ships tafsir data for every registered tafsir', () => {
    for (const tf of TAFSIRS) {
      if (isSplitTafsir(tf.slug)) {
        for (let s = 1; s <= 114; s++) {
          const file = resolve(PUBLIC, 'tafsir', tf.slug, `${s}.json`)
          expect(existsSync(file), file).toBe(true)
        }
      } else {
        const file = resolve(PUBLIC, `tafsir-${tf.slug}.json`)
        expect(existsSync(file), file).toBe(true)
        const data = readJson(file) as Record<string, string[]>
        expect(Object.keys(data).length).toBe(114)
      }
    }
  })

  it('split tafsir files are arrays and real text is present', () => {
    for (const slug of ['tabari', 'qurtubi']) {
      let realAyahs = 0
      for (let s = 1; s <= 114; s++) {
        const arr = readJson(resolve(PUBLIC, 'tafsir', slug, `${s}.json`)) as string[]
        expect(Array.isArray(arr), `${slug}/${s}`).toBe(true)
        realAyahs += arr.filter((x) => typeof x === 'string' && x.trim() && x !== TAFSIR_MISSING).length
      }
      expect(realAyahs, slug).toBeGreaterThan(5000)
    }
  })
})
