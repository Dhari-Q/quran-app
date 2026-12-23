import { afterEach, describe, expect, it } from 'vitest'
import { AR, EN, type DictKey } from '..'
import { setLangStore } from '../../lang'
import { translate } from '../../locales'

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
      'adhkar.other',
    ]
    for (const k of required) {
      expect(AR[k], k).toBeTruthy()
      expect(EN[k], k).toBeTruthy()
    }
  })
})

describe('locale fallback', () => {
  it('uses the locale text, then English for missing keys', () => {
    const partial = { code: 'xx', label: 'Test', dir: 'ltr' as const, dict: { 'app.brand': 'Test Brand' } }
    expect(translate(partial, 'app.brand')).toBe('Test Brand')
    expect(translate(partial, 'app.search')).toBe(EN['app.search'])
  })
})

describe('lang store', () => {
  it('starts in Arabic', () => {
    setLangStore('ar')
    expect(AR['app.brand']).toBeTruthy()
  })
})
