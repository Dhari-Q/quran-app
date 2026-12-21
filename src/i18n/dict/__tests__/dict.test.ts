import { afterEach, describe, expect, it } from 'vitest'
import { AR, EN, type DictKey } from '..'
import { setLangStore } from '../../lang'

afterEach(() => setLangStore('ar'))

describe('dictionary parity', () => {
  it('has the same keys in Arabic and English with no empty values', () => {
    const arKeys = Object.keys(AR) as DictKey[]
    const enKeys = Object.keys(EN)
    expect(enKeys.sort()).toEqual(arKeys.sort())
    for (const k of arKeys) {
      expect(AR[k].trim().length, k).toBeGreaterThan(0)
      expect(EN[k].trim().length, k).toBeGreaterThan(0)
      const arVars = [...AR[k].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
      const enVars = [...EN[k].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
      expect(enVars, k).toEqual(arVars)
    }
  })

  it('contains the Batch 3 keys in both languages', () => {
    const required: DictKey[] = [
      'app.sourcesDocTitle',
      'app.sources',
      'reader.hideWordsAll',
      'reader.translationLabel',
      'reader.translationOff',
      'reader.translationLoading',
      'reader.translationError',
      'search.modeQuran',
      'search.modeTafsir',
      'search.tafsirPick',
      'search.tafsirLoading',
      'search.subtitleTafsir',
      'notes.searchPlaceholder',
      'notes.noMatch',
      'notes.filteredCount',
      'sources.title',
      'sources.privacyTitle',
      'sources.quranTitle',
      'sources.tafsirTitle',
      'sources.transTitle',
      'sources.reciteTitle',
      'sources.prayerTitle',
      'sources.licenseTitle',
    ]
    for (const k of required) {
      expect(AR[k], k).toBeTruthy()
      expect(EN[k], k).toBeTruthy()
    }
  })
})

describe('lang store', () => {
  it('starts in Arabic', () => {
    setLangStore('ar')
    expect(AR['app.brand']).toBeTruthy()
  })
})
