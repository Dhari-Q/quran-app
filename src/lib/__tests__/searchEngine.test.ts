import { describe, expect, it } from 'vitest'
import { SearchEngine } from '../searchEngine'
import type { QuranData } from '../../types'

const quran: QuranData = {
  totalAyahs: 2,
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
  ],
}

describe('SearchEngine (sync fallback when Worker is unavailable)', () => {
  it('builds and searches the Quran index', async () => {
    const engine = new SearchEngine()
    expect(await engine.searchQuran('الرحمن')).toEqual([])
    await engine.buildQuran(quran)
    const hits = await engine.searchQuran('الرحمن')
    expect(hits[0]).toMatchObject({ surah: 1, ayah: 1 })
    engine.dispose()
  })

  it('builds and searches tafsir and translation indexes with skipping', async () => {
    const engine = new SearchEngine()
    await engine.buildTafsir('test', { '1': ['تفسير الرحمن', 'التقوى'] }, ['التقوى'])
    expect(await engine.searchTafsir('test', 'الرحمن')).toHaveLength(1)
    expect(await engine.searchTafsir('test', 'التقوى')).toEqual([])
    expect(await engine.searchTafsir('missing', 'الرحمن')).toEqual([])

    await engine.buildTranslation('en', { '1': ['Mercy', 'Guidance'] })
    const single = await engine.searchTranslation('en', 'mercy')
    expect(single[0]).toMatchObject({ surah: 1, ayah: 1, transSlug: 'en' })
    expect(await engine.searchTranslation('missing', 'mercy')).toEqual([])

    await engine.buildTranslation('fr', { '1': ['Mercy in French'] })
    const all = await engine.searchAllTranslations(['en', 'fr', 'missing'], 'mercy')
    expect(all.map((h) => h.transSlug)).toEqual(['en', 'fr'])
    engine.dispose()
  })
})
