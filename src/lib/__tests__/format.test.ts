import { afterEach, describe, expect, it } from 'vitest'
import {
  ar,
  formatBytes,
  hasBasmalaBanner,
  isSajdah,
  normalizeForSearch,
  stripBasmala,
  surahSearchText,
} from '../format'
import { setLangStore } from '../../i18n/lang'

afterEach(() => setLangStore('ar'))

describe('ar', () => {
  it('converts digits to Arabic-Indic under RTL', () => {
    setLangStore('ar')
    expect(ar(6236)).toBe('٦٢٣٦')
    expect(ar('صفحة 12')).toBe('صفحة ١٢')
  })
  it('keeps Western digits under LTR', () => {
    setLangStore('en')
    expect(ar(6236)).toBe('6236')
  })
})

describe('formatBytes', () => {
  it('formats bytes across units with sensible precision', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(-5)).toBe('0 B')
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1024)).toBe('1.00 KB')
    expect(formatBytes(1536)).toBe('1.50 KB')
    expect(formatBytes(15 * 1024)).toBe('15.0 KB')
    expect(formatBytes(250 * 1024)).toBe('250 KB')
    expect(formatBytes(3.5 * 1024 * 1024)).toBe('3.50 MB')
    expect(formatBytes(2 * 1024 ** 3)).toBe('2.00 GB')
  })
})

describe('basmala', () => {
  it('shows the basmala banner for all surahs except Al-Fatiha and At-Tawbah', () => {
    expect(hasBasmalaBanner(1)).toBe(false)
    expect(hasBasmalaBanner(9)).toBe(false)
    expect(hasBasmalaBanner(2)).toBe(true)
    expect(hasBasmalaBanner(114)).toBe(true)
  })
  it('strips the basmala prefix from the first ayah only', () => {
    expect(stripBasmala('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ', 2, 1)).toBe('الٓمٓ')
    expect(stripBasmala('الٓمٓ', 2, 2)).toBe('الٓمٓ')
    expect(stripBasmala('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 1, 1)).toMatch(/^بِسْمِ/)
  })
})

describe('sajdah', () => {
  it('recognises the 15 sajdah ayahs', () => {
    expect(isSajdah(7, 206)).toBe(true)
    expect(isSajdah(96, 16)).toBe(true)
    expect(isSajdah(2, 255)).toBe(false)
  })
})

describe('normalizeForSearch', () => {
  it('removes diacritics, normalises alef/ya/ta and lowercases', () => {
    expect(normalizeForSearch('سُورَةُ الكَهْفِ')).toBe('الكهف')
    expect(normalizeForSearch('الأَعْلَى')).toBe('الاعلي')
    expect(normalizeForSearch('Al-Faatiha')).toBe('al-faatiha')
  })
  it('builds a searchable string from surah metadata', () => {
    const hay = surahSearchText({
      number: 18,
      name: 'سُورَةُ الكَهْفِ',
      englishName: 'Al-Kahf',
      englishNameTranslation: 'The Cave',
    })
    expect(hay).toContain('الكهف')
    expect(hay).toContain('kahf')
    expect(hay).toContain('cave')
    expect(hay).toContain('18')
  })
})
