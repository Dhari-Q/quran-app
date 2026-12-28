import { beforeEach, describe, expect, it } from 'vitest'
import { claimPrayerNotice, isPrayerNoticeClaimed, prayerNoticeKey } from '../prayerNotice'

beforeEach(() => {
  localStorage.clear()
})

describe('prayer notice dedupe', () => {
  it('builds a stamp from the local day and prayer name', () => {
    expect(prayerNoticeKey('2026-12-29', 'fajr')).toBe('2026-12-29:fajr')
    expect(prayerNoticeKey('2026-12-29', 'isha')).not.toBe(prayerNoticeKey('2026-12-29', 'fajr'))
  })

  it('claims each prayer once and persists the stamp', () => {
    const key = prayerNoticeKey('2026-12-29', 'dhuhr')
    expect(isPrayerNoticeClaimed(key)).toBe(false)
    expect(claimPrayerNotice(key)).toBe(true)
    expect(isPrayerNoticeClaimed(key)).toBe(true)
    expect(claimPrayerNotice(key)).toBe(false)
    expect(localStorage.getItem('quran.prayerNotified.v1')).toBe(key)
  })

  it('does not block a different prayer or the next day', () => {
    expect(claimPrayerNotice(prayerNoticeKey('2026-12-29', 'maghrib'))).toBe(true)
    expect(claimPrayerNotice(prayerNoticeKey('2026-12-29', 'asr'))).toBe(true)
    expect(claimPrayerNotice(prayerNoticeKey('2026-12-30', 'asr'))).toBe(true)
  })
})
