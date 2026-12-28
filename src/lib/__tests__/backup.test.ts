import { beforeEach, describe, expect, it } from 'vitest'
import { backupFileName, createBackup, exportBackupJson, importBackup, parseBackup } from '../backup'
import {
  BOOKMARK_LIMIT,
  getBookmarks,
  getLastPage,
  getNotes,
  getPrayerPrefs,
  getPrefs,
  getWird,
  logWirdPage,
  saveNote,
  setLastPage,
  setLastRead,
  setPrayerPrefs,
  setPrefs,
  setWirdPlan,
  toggleBookmark,
} from '../store'

beforeEach(() => {
  localStorage.clear()
})

describe('backup export', () => {
  it('collects stored user data into a versioned backup file', () => {
    setPrefs({ translation: 'en-sahih', fontSize: 2.5 })
    toggleBookmark(2, 255)
    saveNote(1, 1, 'ملاحظتي')
    setWirdPlan(30)
    logWirdPage(5)
    setPrayerPrefs({ lat: 21.42, lng: 39.82, notify: true })
    setLastRead(2, 255)
    setLastPage(42)
    localStorage.setItem('quran.lang.v1', 'en')
    localStorage.setItem('quran.prayerNotified.v1', '2026-01-01:fajr')

    const now = new Date(2026, 11, 29, 10, 0, 0)
    const backup = createBackup(now)
    expect(backup.app).toBe('quran-app')
    expect(backup.version).toBe(1)
    expect(backup.exportedAt).toBe(now.toISOString())
    expect(Object.keys(backup.data).sort()).toEqual(
      [
        'quran.prefs.v1',
        'quran.last.v1',
        'quran.bookmarks.v1',
        'quran.page.v1',
        'quran.notes.v1',
        'quran.wird.v1',
        'quran.prayer.v1',
      ].sort(),
    )
    const data = backup.data as Record<string, unknown>
    expect(data['quran.prefs.v1']).toMatchObject({ translation: 'en-sahih', fontSize: 2.5 })
    expect(data['quran.bookmarks.v1']).toEqual([{ surah: 2, ayah: 255, ts: expect.any(Number) }])
    expect(data['quran.lang.v1']).toBeUndefined()
    expect(data['quran.prayerNotified.v1']).toBeUndefined()
  })

  it('builds a date-stamped json filename and valid json text', () => {
    expect(backupFileName(new Date(2026, 0, 5))).toBe('quran-backup-2026-01-05.json')
    setPrefs({ repeat: 3 })
    const parsed = JSON.parse(exportBackupJson()) as { app: string; version: number; data: Record<string, unknown> }
    expect(parsed.app).toBe('quran-app')
    expect(parsed.version).toBe(1)
    expect(parsed.data['quran.prefs.v1']).toMatchObject({ repeat: 3 })
  })

  it('omits malformed stored values when exporting', () => {
    localStorage.setItem('quran.page.v1', JSON.stringify(999))
    localStorage.setItem('quran.bookmarks.v1', JSON.stringify([{ surah: 2, ayah: 255, ts: 1 }, { surah: 'x' }]))
    const backup = createBackup()
    expect(backup.data['quran.page.v1']).toBeUndefined()
    expect(backup.data['quran.bookmarks.v1']).toEqual([{ surah: 2, ayah: 255, ts: 1 }])
  })
})

describe('backup import', () => {
  it('round-trips user data into a clean storage', () => {
    setPrefs({
      tafsir: 'qurtubi',
      fontSize: 2.2,
      translation: 'fr-hamidullah',
      reciter: 'ar.husary',
      repeat: 5,
      rate: 1.25,
    })
    for (let i = 1; i <= 5; i++) toggleBookmark(2, i)
    saveNote(3, 7, 'تدبر')
    setWirdPlan(60)
    logWirdPage(12)
    setPrayerPrefs({ method: 'Egyptian', lat: 30.0444, lng: 31.2357, notify: true })
    setLastRead(18, 10)
    setLastPage(293)
    localStorage.setItem('quran.adhkar.v1', JSON.stringify({ date: '2026-12-29', counts: { m01: 2 } }))

    const json = exportBackupJson()
    const expectedBookmarks = getBookmarks()
    const expectedNotes = getNotes()
    const expectedWird = getWird()
    const expectedPrayer = getPrayerPrefs()
    const expectedPrefs = getPrefs()

    localStorage.clear()
    localStorage.setItem('quran.lang.v1', 'fr')

    const res = importBackup(json)
    expect(res).toEqual({
      ok: true,
      applied: 8,
      keys: [
        'quran.prefs.v1',
        'quran.last.v1',
        'quran.bookmarks.v1',
        'quran.page.v1',
        'quran.notes.v1',
        'quran.wird.v1',
        'quran.prayer.v1',
        'quran.adhkar.v1',
      ],
    })
    expect(getPrefs()).toMatchObject(expectedPrefs)
    expect(getBookmarks()).toEqual(expectedBookmarks)
    expect(getNotes()).toEqual(expectedNotes)
    expect(getWird()).toEqual(expectedWird)
    expect(getPrayerPrefs()).toMatchObject(expectedPrayer)
    expect(getLastPage()).toBe(293)
    expect(localStorage.getItem('quran.last.v1')).toBe(JSON.stringify({ surah: 18, ayah: 10 }))
    expect(localStorage.getItem('quran.lang.v1')).toBe('fr')
  })

  it('rejects invalid json, foreign files and unsupported versions', () => {
    expect(parseBackup('not json')).toEqual({ ok: false, error: 'invalid-json' })
    expect(parseBackup('{"app":"other","version":1,"data":{}}')).toEqual({ ok: false, error: 'invalid-format' })
    expect(parseBackup('{"app":"quran-app","version":2,"data":{}}')).toEqual({
      ok: false,
      error: 'unsupported-version',
    })
    expect(parseBackup('{"app":"quran-app","version":1}')).toEqual({ ok: false, error: 'invalid-format' })
    expect(importBackup('[]')).toEqual({ ok: false, error: 'invalid-format' })
  })

  it('returns empty when no importable section is present', () => {
    expect(importBackup('{"app":"quran-app","version":1,"data":{}}')).toEqual({ ok: false, error: 'empty' })
    expect(importBackup('{"app":"quran-app","version":1,"data":{"quran.lang.v1":"en","x":1}}')).toEqual({
      ok: false,
      error: 'empty',
    })
    expect(
      importBackup('{"app":"quran-app","version":1,"data":{"quran.page.v1":999,"quran.bookmarks.v1":"bad"}}'),
    ).toEqual({ ok: false, error: 'empty' })
    expect(localStorage.getItem('quran.lang.v1')).toBeNull()
  })

  it('sanitizes invalid entries and caps bookmarks at the limit', () => {
    const bookmarks = Array.from({ length: BOOKMARK_LIMIT + 5 }, (_, i) => ({
      surah: 2,
      ayah: i + 1,
      ts: i,
    }))
    bookmarks.push({ surah: 999, ayah: 1, ts: 1 } as never)
    const payload = JSON.stringify({
      app: 'quran-app',
      version: 1,
      exportedAt: '2026-01-01T00:00:00.000Z',
      data: {
        'quran.bookmarks.v1': bookmarks,
        'quran.notes.v1': [
          { surah: 1, ayah: 1, text: '  صالح  ', ts: 5 },
          { surah: 1, ayah: 1, text: 'مكرر', ts: 6 },
          { surah: 0, ayah: 1, text: 'خارج النطاق', ts: 7 },
          { surah: 2, ayah: 2, text: '   ', ts: 8 },
        ],
        'quran.prefs.v1': { fontSize: 99, repeat: 5, rate: 1, translation: '' },
        'quran.prayer.v1': { method: 'Karachi', lat: 200, lng: 10, notify: true },
        'quran.page.v1': 604,
      },
    })
    const res = importBackup(payload)
    expect(res.ok).toBe(true)
    expect(getBookmarks()).toHaveLength(BOOKMARK_LIMIT)
    expect(getBookmarks()[0]).toEqual({ surah: 2, ayah: 1, ts: 0 })
    expect(getNotes()).toEqual([{ surah: 1, ayah: 1, text: 'صالح', ts: 5 }])
    expect(getPrefs().fontSize).toBe(2)
    expect(getPrayerPrefs()).toMatchObject({ method: 'Karachi', lat: null, lng: null, notify: true })
    expect(getLastPage()).toBe(604)
  })
})
