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

  it('contains the UI polish keys in both languages', () => {
    const required: DictKey[] = [
      'app.menuRead',
      'app.menuTools',
      'app.menuAbout',
      'app.themeToPaper',
      'app.themeToNight',
      'reader.progressLabel',
      'reader.surahPrev',
      'reader.surahNext',
      'tafsir.showAyah',
      'tafsir.hideAyah',
      'tafsir.actionsLabel',
      'card.lastRead',
      'card.bookmarked',
      'search.recentTitle',
      'search.recentClear',
    ]
    for (const k of required) {
      expect(AR[k], k).toBeTruthy()
      expect(EN[k], k).toBeTruthy()
    }
  })

  it('keeps the recitation labels free of emoji glyphs in every locale', () => {
    for (const locale of LOCALES) {
      for (const key of ['reader.recite', 'reader.playWholeSurah'] as const) {
        expect(translate(locale, key), `${locale.code}:${key}`).not.toMatch(/[▶►▸]/)
      }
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
    expect(LOCALES.map((l) => l.code)).toEqual(['ar', 'en', 'ur', 'id', 'bn', 'tr', 'fr', 'es', 'ru'])
    for (const locale of LOCALES) {
      expect(locale.label.trim().length, locale.code).toBeGreaterThan(0)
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

  it('ships complete dictionaries for all non-Arabic UI languages', () => {
    const arKeys = Object.keys(AR) as DictKey[]
    const expected: Record<string, { label: string; dir: 'rtl' | 'ltr'; brand: string }> = {
      en: { label: 'English', dir: 'ltr', brand: 'The Noble Quran' },
      ur: { label: 'اردو', dir: 'rtl', brand: 'قرآن کریم' },
      id: { label: 'Bahasa Indonesia', dir: 'ltr', brand: 'Al-Quran Karim' },
      bn: { label: 'বাংলা', dir: 'ltr', brand: 'আল-কুরআনুল কারীম' },
      tr: { label: 'Türkçe', dir: 'ltr', brand: "Kur'an-ı Kerim" },
      fr: { label: 'Français', dir: 'ltr', brand: 'Le Noble Coran' },
      es: { label: 'Español', dir: 'ltr', brand: 'El Noble Corán' },
      ru: { label: 'Русский', dir: 'ltr', brand: 'Благородный Коран' },
    }
    for (const [code, meta] of Object.entries(expected)) {
      const locale = getLocale(code)
      expect(locale.label, code).toBe(meta.label)
      expect(locale.dir, code).toBe(meta.dir)
      for (const k of arKeys) {
        expect(locale.dict[k], `${code}:${k}`).toBeTruthy()
      }
      expect(translate(locale, 'app.brand'), code).toBe(meta.brand)
    }
    expect(translate(getLocale('id'), 'app.langMenu')).toBe('Bahasa')
    expect(translate(getLocale('id'), 'bookmarks.title')).toBe('Penanda')
  })
})

describe('lang store', () => {
  it('starts in Arabic', () => {
    setLangStore('ar')
    expect(AR['app.brand']).toBeTruthy()
  })
})
