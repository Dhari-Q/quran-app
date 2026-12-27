import { afterEach, describe, expect, it } from 'vitest'
import { AR, EN, type DictKey } from '..'
import { setLangStore } from '../../lang'
import { LOCALES, getLocale, translate } from '../../locales'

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

  it('keeps every registered locale safe to use', () => {
    expect(LOCALES.map((l) => l.code)).toEqual(expect.arrayContaining(['ar', 'en', 'bn', 'id']))
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(locale.dict)) {
        const k = key as DictKey
        expect(typeof value, `${locale.code}:${k}`).toBe('string')
        const v = value as string
        expect(v.trim().length, `${locale.code}:${k}`).toBeGreaterThan(0)
        expect(EN[k], `${locale.code}:${k}`).toBeTruthy()
        const expected = [...EN[k].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
        const actual = [...v.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
        expect(actual, `${locale.code}:${k}`).toEqual(expected)
      }
    }
  })

  it('falls back from Bengali to English for untranslated keys', () => {
    const bn = getLocale('bn')
    expect(bn.dir).toBe('ltr')
    expect(translate(bn, 'app.brand')).toBe('আল-কুরআনুল কারীম')
    expect(translate(bn, 'app.sources')).toBe(EN['app.sources'])
  })

  it('ships a complete Indonesian dictionary', () => {
    const id = getLocale('id')
    expect(id.dir).toBe('ltr')
    expect(id.label).toBe('Bahasa Indonesia')
    for (const k of Object.keys(AR) as DictKey[]) {
      expect(id.dict[k], `id:${k}`).toBeTruthy()
    }
    expect(translate(id, 'app.brand')).toBe('Al-Quran Karim')
    expect(translate(id, 'app.langMenu')).toBe('Bahasa')
    expect(translate(id, 'bookmarks.title')).toBe('Penanda')
  })
})

describe('lang store', () => {
  it('starts in Arabic', () => {
    setLangStore('ar')
    expect(AR['app.brand']).toBeTruthy()
  })
})
