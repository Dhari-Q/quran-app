import { beforeEach, describe, expect, it } from 'vitest'
import {
  BOOKMARK_LIMIT,
  RECENT_SEARCH_LIMIT,
  addRecentSearch,
  clearRecentSearches,
  deleteNote,
  getAdhkarProgress,
  getBookmarks,
  getNote,
  getNotes,
  getPrayerPrefs,
  getPrefs,
  getRecentSearches,
  getWird,
  logWirdPage,
  removeBookmark,
  saveNote,
  setAdhkarProgress,
  setPrayerPrefs,
  setPrefs,
  setWirdPlan,
  todayKey,
  toggleBookmark,
} from '../store'

beforeEach(() => {
  localStorage.clear()
})

describe('prefs', () => {
  it('returns sensible defaults including no translation and the night theme', () => {
    const p = getPrefs()
    expect(p).toMatchObject({
      tafsir: 'muyassar',
      reciter: 'ar.alafasy',
      repeat: 1,
      rate: 1,
      translation: '',
      theme: 'night',
    })
  })

  it('merges partial updates and persists them', () => {
    setPrefs({ translation: 'en-sahih', fontSize: 2.4 })
    setPrefs({ fontSize: 3 })
    const p = getPrefs()
    expect(p.translation).toBe('en-sahih')
    expect(p.fontSize).toBe(3)
    expect(p.tafsir).toBe('muyassar')
  })
})

describe('bookmarks', () => {
  it('adds, unshifts and toggles bookmarks', () => {
    expect(getBookmarks()).toEqual([])
    toggleBookmark(2, 255)
    toggleBookmark(1, 1)
    const list = getBookmarks()
    expect(list.map((b) => `${b.surah}:${b.ayah}`)).toEqual(['1:1', '2:255'])
    toggleBookmark(2, 255)
    expect(getBookmarks().map((b) => `${b.surah}:${b.ayah}`)).toEqual(['1:1'])
  })

  it('removes a specific bookmark and keeps the rest', () => {
    toggleBookmark(2, 255)
    toggleBookmark(1, 1)
    const left = removeBookmark(2, 255)
    expect(left.map((b) => `${b.surah}:${b.ayah}`)).toEqual(['1:1'])
    expect(getBookmarks().map((b) => `${b.surah}:${b.ayah}`)).toEqual(['1:1'])
    expect(removeBookmark(9, 9).map((b) => `${b.surah}:${b.ayah}`)).toEqual(['1:1'])
  })

  it('caps the list at BOOKMARK_LIMIT and returns exactly what was stored', () => {
    for (let i = 1; i <= BOOKMARK_LIMIT + 1; i++) toggleBookmark(2, i)
    const stored = getBookmarks()
    expect(stored).toHaveLength(BOOKMARK_LIMIT)
    expect(stored[0]).toMatchObject({ surah: 2, ayah: BOOKMARK_LIMIT + 1 })
    expect(stored.map((b) => `${b.surah}:${b.ayah}`)).not.toContain('2:1')
    // الإرجاع يجب أن يطابق المخزَّن (العنصر الأقدم أُسقط)
    expect(toggleBookmark(2, 1)).toEqual(getBookmarks())
    expect(getBookmarks()).toHaveLength(BOOKMARK_LIMIT)
    expect(getBookmarks().map((b) => `${b.surah}:${b.ayah}`)).not.toContain('2:2')
  })
})

describe('notes', () => {
  it('saves trimmed notes, updates existing ones and deletes when empty', () => {
    saveNote(2, 255, '  آية الكرسي — أعظم آية  ')
    expect(getNote(2, 255)?.text).toBe('آية الكرسي — أعظم آية')
    saveNote(2, 255, 'تحديث')
    expect(getNotes()).toHaveLength(1)
    expect(getNote(2, 255)?.text).toBe('تحديث')
    saveNote(2, 255, '   ')
    expect(getNote(2, 255)).toBeNull()
  })

  it('keeps multiple notes and deletes by reference', () => {
    saveNote(1, 1, 'أ')
    saveNote(1, 2, 'ب')
    expect(getNotes()).toHaveLength(2)
    deleteNote(1, 1)
    expect(getNotes().map((n) => n.ayah)).toEqual([2])
  })
})

describe('wird', () => {
  it('starts inactive with an empty plan', () => {
    expect(getWird()).toMatchObject({ plan: 0, pages: {} })
  })

  it('starts a fresh khatma plan and logs unique pages', () => {
    setWirdPlan(60)
    const w0 = getWird()
    expect(w0.plan).toBe(60)
    expect(w0.start).toBe(todayKey())
    expect(w0.pages).toEqual({})

    logWirdPage(10)
    logWirdPage(10)
    logWirdPage(12)
    logWirdPage(0) // خارج النطاق
    logWirdPage(605) // خارج النطاق
    const w = getWird()
    expect(w.pages[todayKey()]).toEqual([10, 12])
  })

  it('ignores invalid stored plans and keeps only numeric pages', () => {
    localStorage.setItem('quran.wird.v1', JSON.stringify({ plan: 7, start: '2026-01-01', pages: { d: [1, 'x', 2] } }))
    const w = getWird()
    expect(w.plan).toBe(0)
    expect(w.pages.d).toEqual([1, 2])
  })
})

describe('prayer prefs', () => {
  it('merges partial updates', () => {
    expect(getPrayerPrefs()).toMatchObject({ method: 'UmmAlQura', lat: null, lng: null, notify: false })
    setPrayerPrefs({ lat: 21.42, lng: 39.82 })
    setPrayerPrefs({ notify: true })
    expect(getPrayerPrefs()).toMatchObject({ method: 'UmmAlQura', lat: 21.42, lng: 39.82, notify: true })
  })
})

describe('recent searches', () => {
  it('stores trimmed unique queries, newest first, ignoring short input', () => {
    expect(getRecentSearches()).toEqual([])
    expect(addRecentSearch('  ق  ')).toEqual([])
    addRecentSearch('  الرحمن  ')
    addRecentSearch('الكهف')
    addRecentSearch('الرحمن')
    expect(getRecentSearches()).toEqual(['الرحمن', 'الكهف'])
  })

  it('caps the history at RECENT_SEARCH_LIMIT and clears it', () => {
    for (let i = 1; i <= RECENT_SEARCH_LIMIT + 3; i++) addRecentSearch(`بحث ${i}`)
    const list = getRecentSearches()
    expect(list).toHaveLength(RECENT_SEARCH_LIMIT)
    expect(list[0]).toBe(`بحث ${RECENT_SEARCH_LIMIT + 3}`)
    expect(list).not.toContain('بحث 1')
    expect(clearRecentSearches()).toEqual([])
    expect(getRecentSearches()).toEqual([])
  })

  it('survives corrupted storage', () => {
    localStorage.setItem('quran.recentSearch.v1', 'not-json')
    expect(getRecentSearches()).toEqual([])
    localStorage.setItem('quran.recentSearch.v1', JSON.stringify(['ok', 3, '', 'x', '  صبر  ']))
    expect(getRecentSearches()).toEqual(['ok', '  صبر  '])
  })
})

describe('adhkar progress', () => {
  it('stores counts for today and drops stale days', () => {
    expect(getAdhkarProgress()).toEqual({})
    setAdhkarProgress({ m01: 3 })
    expect(getAdhkarProgress()).toEqual({ m01: 3 })
    localStorage.setItem('quran.adhkar.v1', JSON.stringify({ date: '2000-01-01', counts: { m01: 3 } }))
    expect(getAdhkarProgress()).toEqual({})
  })
})
