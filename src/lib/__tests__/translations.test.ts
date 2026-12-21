import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTranslation, TRANSLATIONS } from '../translations'
import { isSplitTafsir, TAFSIR_MISSING } from '../data'
import { TAFSIRS } from '../../components/TafsirPanel'
import { RECITERS } from '../../components/AudioPlayer'
import { TRANSLATIONS as FETCH_TRANSLATIONS } from '../../../scripts/fetch-translations.mjs'

const PUBLIC = resolve(process.cwd(), 'public/data')
const readJson = (file: string) => JSON.parse(readFileSync(file, 'utf8'))

describe('translations registry', () => {
  it('lists 8 unique trusted editions', () => {
    expect(TRANSLATIONS).toHaveLength(8)
    expect(new Set(TRANSLATIONS.map((t) => t.slug)).size).toBe(8)
    expect(new Set(TRANSLATIONS.map((t) => t.edition)).size).toBe(8)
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
  it('registers 8 tafsirs, 6 reciters, and split tafsir flags', () => {
    expect(TAFSIRS).toHaveLength(8)
    expect(new Set(TAFSIRS.map((t) => t.slug)).size).toBe(8)
    expect(TAFSIRS.filter((t) => isSplitTafsir(t.slug)).map((t) => t.slug)).toEqual(['tabari', 'qurtubi'])
    expect(RECITERS).toHaveLength(6)
    expect(new Set(RECITERS.map((r) => r.id)).size).toBe(6)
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
