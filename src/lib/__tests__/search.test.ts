import { describe, expect, it } from 'vitest'
import {
  getSearchIndex,
  indexTafsir,
  indexTranslation,
  searchIndex,
  searchQuran,
  searchTranslationIndexes,
} from '../search'
import type { QuranData } from '../../types'

const quran: QuranData = {
  totalAyahs: 4,
  surahs: [
    {
      number: 1,
      name: 'سُورَةُ ٱلْفَاتِحَةِ',
      englishName: 'Al-Faatiha',
      englishNameTranslation: 'The Opening',
      numberOfAyahs: 2,
      revelationType: 'Meccan',
      ayahs: [
        { n: 1, text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ' },
        { n: 2, text: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ' },
      ],
    },
    {
      number: 2,
      name: 'سُورَةُ البَقَرَةِ',
      englishName: 'Al-Baqara',
      englishNameTranslation: 'The Cow',
      numberOfAyahs: 2,
      revelationType: 'Medinan',
      ayahs: [
        { n: 1, text: 'الٓمٓ' },
        { n: 2, text: 'ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ' },
      ],
    },
  ],
}

const index = getSearchIndex(quran)
const flat = (hit: ReturnType<typeof searchQuran>[number]) => hit.parts.map((p) => p.text).join('')

describe('Quran search', () => {
  it('ignores diacritics and small alef (الرحمن matches ٱلرَّحْمَٰنِ)', () => {
    const hits = searchQuran(index, 'الرحمن')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0]).toMatchObject({ surah: 1, ayah: 1 })
    expect(hits[0].parts.some((p) => p.hit)).toBe(true)
    expect(flat(hits[0])).toContain('رَّحْمَٰن')
  })

  it('unifies hamzas and accepts fully vocalized queries', () => {
    expect(searchQuran(index, 'الحمد لله')[0]).toMatchObject({ surah: 1, ayah: 2 })
    expect(searchQuran(index, 'الْحَمْدُ لِلَّهِ')[0]).toMatchObject({ surah: 1, ayah: 2 })
    expect(searchQuran(index, 'العالمين')[0]).toMatchObject({ surah: 1, ayah: 2 })
  })

  it('matches across stop marks and spaces inside an ayah', () => {
    const hits = searchQuran(index, 'لا ريب')
    expect(hits).toHaveLength(1)
    expect(hits[0]).toMatchObject({ surah: 2, ayah: 2 })
    expect(flat(hits[0])).toContain('لَا رَيْبَ')
  })

  it('returns nothing for unknown words or single-character queries', () => {
    expect(searchQuran(index, 'زلزلة')).toEqual([])
    expect(searchQuran(index, 'ا')).toEqual([])
  })

  it('respects the results limit', () => {
    const hits = searchQuran(index, 'ال', 1)
    expect(hits).toHaveLength(1)
  })
})

describe('tafsir search index', () => {
  const SKIP = 'لا تفسير مستقل'
  const data = {
    '1': ['تفسير البسملة والرحمن الرحيم', ''],
    '2': [SKIP, 'الكلام على الصبر والتقوى في الآية'],
  }

  it('skips empty entries and placeholder notes while keeping ayah numbers', () => {
    const idx = indexTafsir(data, new Set([SKIP]))
    expect(idx).toHaveLength(2)
    expect(idx.map((x) => `${x.surah}:${x.ayah}`)).toEqual(['1:1', '2:2'])
  })

  it('searches tafsir text with the same normalization', () => {
    const idx = indexTafsir(data, new Set([SKIP]))
    const bySalah = searchIndex(idx, 'الرحمن')
    expect(bySalah).toHaveLength(1)
    expect(bySalah[0]).toMatchObject({ surah: 1, ayah: 1 })
    const byTaqwa = searchIndex(idx, 'التقوى')
    expect(byTaqwa).toHaveLength(1)
    expect(byTaqwa[0]).toMatchObject({ surah: 2, ayah: 2 })
    expect(byTaqwa[0].parts.some((p) => p.hit)).toBe(true)
    expect(searchIndex(idx, 'لا يوجد')).toEqual([])
  })
})

describe('translation search index', () => {
  const data = {
    '1': [
      'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
      'All praise is due to Allah, Lord of the worlds.',
    ],
    '2': ['This is the Book about which there is no doubt, a guidance for the righteous.'],
  }

  it('searches translated meanings case-insensitively and keeps ayah references', () => {
    const idx = indexTranslation(data)
    expect(idx).toHaveLength(3)

    const mercy = searchIndex(idx, 'merciful')
    expect(mercy).toHaveLength(1)
    expect(mercy[0]).toMatchObject({ surah: 1, ayah: 1 })
    expect(mercy[0].parts.filter((p) => p.hit).map((p) => p.text)).toEqual(['Merciful'])

    const guidance = searchIndex(idx, 'GUIDANCE')
    expect(guidance).toHaveLength(1)
    expect(guidance[0]).toMatchObject({ surah: 2, ayah: 1 })
    expect(flat(guidance[0])).toContain('guidance')
  })

  it('skips blank translation entries', () => {
    expect(indexTranslation({ '1': ['', '   '], '2': ['Mercy'] })).toHaveLength(1)
  })

  it('merges hits across translations ordered by surah, ayah then language order', () => {
    const en = indexTranslation({ '1': ['Mercy and mercy'], '2': ['Mercy'] })
    const fr = indexTranslation({ '1': ['La miséricorde'], '2': ['Miséricorde'] })
    const merged = searchTranslationIndexes(
      [
        { slug: 'fr-hamidullah', index: fr },
        { slug: 'en-sahih', index: en },
      ],
      'mercy',
      ['en-sahih', 'fr-hamidullah'],
    )
    expect(merged.every((h) => h.transSlug === 'en-sahih')).toBe(true)
    expect(merged.map((h) => `${h.surah}:${h.ayah}`)).toEqual(['1:1', '2:1'])
    const both = searchTranslationIndexes(
      [
        { slug: 'en-sahih', index: indexTranslation({ '1': ['Mercy'] }) },
        { slug: 'fr-hamidullah', index: indexTranslation({ '1': ['Mercy in French'] }) },
      ],
      'mercy',
      ['en-sahih', 'fr-hamidullah'],
    )
    expect(both.map((h) => h.transSlug)).toEqual(['en-sahih', 'fr-hamidullah'])
    expect(both[1]).toMatchObject({ surah: 1, ayah: 1 })
  })
})
