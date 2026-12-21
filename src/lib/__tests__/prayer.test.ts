import { describe, expect, it } from 'vitest'
import { ALL_PRAYERS, FIVE_PRAYERS, METHODS, angleDiff, nextPrayer, prayerTimesAt, qiblaAngle } from '../prayer'

const DATE = new Date(2026, 5, 21, 12)

describe('prayer times', () => {
  it('computes ordered times for Makkah with Umm al-Qura', () => {
    const pt = prayerTimesAt(21.4225, 39.8262, DATE, 'UmmAlQura')
    const times = ALL_PRAYERS.map((k) => pt[k].getTime())
    for (const t of times) expect(Number.isFinite(t)).toBe(true)
    for (let i = 1; i < times.length; i++) expect(times[i]).toBeGreaterThan(times[i - 1])
  })

  it('returns valid times for every supported calculation method', () => {
    for (const method of METHODS) {
      const pt = prayerTimesAt(30.0444, 31.2357, DATE, method)
      expect(pt.fajr.getTime()).toBeLessThan(pt.dhuhr.getTime())
      expect(pt.maghrib.getTime()).toBeLessThan(pt.isha.getTime())
    }
  })

  it('falls back to Umm al-Qura for unknown method keys', () => {
    const a = prayerTimesAt(21.4225, 39.8262, DATE, 'not-a-method')
    const b = prayerTimesAt(21.4225, 39.8262, DATE, 'UmmAlQura')
    expect(a.fajr.getTime()).toBe(b.fajr.getTime())
  })

  it('finds the next prayer after now', () => {
    const now = new Date(2026, 5, 21, 12)
    const next = nextPrayer(21.4225, 39.8262, now, 'UmmAlQura')
    expect(FIVE_PRAYERS).toContain(next.key)
    expect(next.time.getTime()).toBeGreaterThan(now.getTime())
  })

  it('rolls over to tomorrow’s fajr after isha', () => {
    const pt = prayerTimesAt(21.4225, 39.8262, new Date(2026, 5, 21, 12), 'UmmAlQura')
    const afterIsha = new Date(pt.isha.getTime() + 60_000)
    expect(nextPrayer(21.4225, 39.8262, afterIsha, 'UmmAlQura').key).toBe('fajr')
  })
})

describe('qibla', () => {
  it('points roughly southeast from London and east-southeast from Cairo', () => {
    const london = qiblaAngle(51.5074, -0.1278)
    expect(london).toBeGreaterThan(115)
    expect(london).toBeLessThan(123)
    const cairo = qiblaAngle(30.0444, 31.2357)
    expect(cairo).toBeGreaterThan(130)
    expect(cairo).toBeLessThan(140)
  })
})

describe('angleDiff', () => {
  it('returns the smallest angle between two bearings', () => {
    expect(angleDiff(350, 10)).toBeCloseTo(20)
    expect(angleDiff(10, 350)).toBeCloseTo(20)
    expect(angleDiff(0, 180)).toBeCloseTo(180)
    expect(angleDiff(90, 270)).toBeCloseTo(180)
    expect(angleDiff(45, 45)).toBeCloseTo(0)
  })
})
